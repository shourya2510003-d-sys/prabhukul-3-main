import { initialFAQBank } from '../data/faqBank';
import { products as catalogProducts } from '../data/catalog';

const STORAGE_KEY = 'prabhukul_faq_bank_v1';

// In-memory cache with invalidation on write
let memoryCache = null;

export function invalidateFAQCache() {
  memoryCache = null;
}

export function sanitizeText(input) {
  if (!input) return '';
  return String(input)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')
    .trim();
}

export function safeJsonLd(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

function resolveInitialProductMappings(faqs) {
  return faqs.map((faq) => {
    if (faq.relatedProductIds && faq.relatedProductIds.length > 0) return faq;
    const hint = (faq.productHint || '').toLowerCase().trim();
    if (!hint || hint.includes('verify exact sku') || hint === 'prabhukul website' || hint === 'hing knowledge' || hint === 'all hing products') {
      return faq;
    }
    const matched = catalogProducts
      .filter((p) => (p.name || p.title || '').toLowerCase().includes(hint))
      .map((p) => p.id);
    return {
      ...faq,
      relatedProductIds: matched,
      needsReview: matched.length === 0 ? true : faq.needsReview,
    };
  });
}

export function getAllFAQs() {
  if (memoryCache) return memoryCache;
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : null;
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        memoryCache = parsed;
        return memoryCache;
      }
    }
  } catch {
    // Fallback to initial bank
  }
  const seeded = resolveInitialProductMappings(initialFAQBank);
  memoryCache = seeded;
  return seeded;
}

export function saveAllFAQs(faqs) {
  memoryCache = faqs;
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(faqs));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function getPublishedFAQs() {
  return getAllFAQs()
    .filter((f) => f.status === 'published' && f.question?.trim() && f.answer?.trim())
    .sort((a, b) => (b.priority || 0) - (a.priority || 0));
}

export function getFAQsByProduct(productId, productCategory = '') {
  const published = getPublishedFAQs();
  return published.filter((f) => {
    const byId = Array.isArray(f.relatedProductIds) && f.relatedProductIds.includes(productId);
    const byCat =
      productCategory &&
      f.category &&
      f.category.toLowerCase().includes(productCategory.toLowerCase()) &&
      (!f.relatedProductIds || f.relatedProductIds.length === 0);
    return byId || byCat;
  });
}

export function getFAQsByCategory(category) {
  const published = getPublishedFAQs();
  if (!category || category === 'All') return published;
  return published.filter((f) => f.category === category);
}

export function createFAQ(payload) {
  const all = getAllFAQs();
  const now = new Date().toISOString();
  const question = sanitizeText(payload.question);
  const answer = sanitizeText(payload.answer);
  const id = payload.id || `FAQ-${String(all.length + 1).padStart(3, '0')}`;
  const status = answer ? payload.status || 'draft' : 'draft';

  const newFaq = {
    id,
    question,
    answer,
    slug: payload.slug || `${id.toLowerCase()}-${slugify(question)}`,
    category: sanitizeText(payload.category) || 'Hing Products',
    relatedProductIds: Array.isArray(payload.relatedProductIds) ? payload.relatedProductIds : [],
    relatedArticleIds: Array.isArray(payload.relatedArticleIds) ? payload.relatedArticleIds : [],
    language: payload.language || 'en',
    priority: Number(payload.priority) || 50,
    status,
    needsReview: Boolean(payload.needsReview),
    productHint: sanitizeText(payload.productHint || ''),
    createdAt: now,
    updatedAt: now,
    lastReviewedAt: status === 'published' ? now : null,
  };

  const updated = [newFaq, ...all];
  saveAllFAQs(updated);
  return newFaq;
}

export function updateFAQ(id, patch) {
  const all = getAllFAQs();
  const now = new Date().toISOString();
  const updated = all.map((f) => {
    if (f.id !== id) return f;
    const nextAnswer = patch.answer !== undefined ? sanitizeText(patch.answer) : f.answer;
    const nextQuestion = patch.question !== undefined ? sanitizeText(patch.question) : f.question;
    let nextStatus = patch.status !== undefined ? patch.status : f.status;
    if (nextStatus === 'published' && !nextAnswer.trim()) {
      nextStatus = 'draft'; // Prevent publishing incomplete answers
    }
    return {
      ...f,
      ...patch,
      question: nextQuestion,
      answer: nextAnswer,
      status: nextStatus,
      updatedAt: now,
      lastReviewedAt: nextStatus === 'published' ? now : f.lastReviewedAt,
    };
  });
  saveAllFAQs(updated);
  return updated.find((f) => f.id === id);
}

export function deleteFAQ(id) {
  const updated = getAllFAQs().filter((f) => f.id !== id);
  saveAllFAQs(updated);
  return updated;
}

export function detectDuplicateQuestions(faqs) {
  const seen = new Map();
  const duplicates = [];
  for (const f of faqs) {
    const key = (f.question || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!key) continue;
    if (seen.has(key)) {
      duplicates.push({ id: f.id, duplicateOf: seen.get(key), question: f.question });
    } else {
      seen.set(key, f.id);
    }
  }
  return duplicates;
}

export function validateFAQSchema(faq) {
  const errors = [];
  if (!faq.question || faq.question.trim().length < 5) errors.push('Question is too short.');
  if (!faq.answer || faq.answer.trim().length < 10) errors.push('Answer is missing or incomplete.');
  if (!faq.category) errors.push('Category is required.');
  if (faq.needsReview) errors.push('Ambiguous product mapping flagged for manual review.');
  return { valid: errors.length === 0, errors };
}

export function importFAQsFromCSV(csvText) {
  const lines = String(csvText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return { imported: 0, skipped: 0, flagged: 0 };

  const existing = getAllFAQs();
  const existingQuestions = new Set(existing.map((f) => f.question.toLowerCase().trim()));
  const now = new Date().toISOString();
  const newItems = [];
  let skipped = 0;
  let flagged = 0;

  for (let i = 1; i < lines.length; i++) {
    // Simple CSV parser supporting quoted fields
    const cols = [];
    let cur = '';
    let inQuotes = false;
    for (let c = 0; c < lines[i].length; c++) {
      const ch = lines[i][c];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        cols.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    cols.push(cur.trim());

    const [faqId, category, productHint, question] = cols;
    if (!question || existingQuestions.has(question.toLowerCase().trim())) {
      skipped++;
      continue;
    }

    const isAmbiguous = /verify exact sku/i.test(productHint || '');
    const matchedProducts =
      !isAmbiguous && productHint
        ? catalogProducts
            .filter((p) => (p.name || p.title || '').toLowerCase().includes(productHint.toLowerCase()))
            .map((p) => p.id)
        : [];

    const needsReview = isAmbiguous || (matchedProducts.length === 0 && !/website/i.test(productHint || ''));
    if (needsReview) flagged++;

    const id = faqId || `FAQ-CSV-${Date.now()}-${i}`;
    newItems.push({
      id,
      question: sanitizeText(question),
      answer: '',
      slug: `${id.toLowerCase()}-${slugify(question)}`,
      category: sanitizeText(category) || 'Hing Products',
      relatedProductIds: matchedProducts,
      relatedArticleIds: [],
      language: 'en',
      priority: 40,
      status: 'draft',
      needsReview,
      productHint: sanitizeText(productHint || ''),
      createdAt: now,
      updatedAt: now,
      lastReviewedAt: null,
    });
    existingQuestions.add(question.toLowerCase().trim());
  }

  if (newItems.length > 0) {
    saveAllFAQs([...existing, ...newItems]);
  }
  return { imported: newItems.length, skipped, flagged };
}
