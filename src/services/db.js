import { initFirebaseSync, pushToFirebase, getMediaAssetFromFirestore } from './firebase';
import { products as initialProducts } from '../data/catalog';
import * as initialHomeData from '../data/homeData';
import { galleryMedia } from '../data/galleryData';
import { 
  fetchProductsFromBackend, 
  saveProductToBackend, 
  toggleProductStatusOnBackend, 
  deleteProductOnBackend 
} from './productApi';

export const STORAGE_KEYS = {
  PRODUCTS: 'pk_products_v2',
  HOMEPAGE: 'pk_homepage',
  MEDIA: 'pk_media_v2',
  AUTH: 'pk_auth_session',
  CATEGORIES: 'pk_categories'
};


// ─────────────────────────────────────────────────────────────
// INDEXEDDB & STORAGE MIGRATION (Bypass 5MB Quota)
// ─────────────────────────────────────────────────────────────
const imageCache = new Map();

export function initImageInterceptor() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const resolveImage = (img) => {
    const src = img.getAttribute('src');
    if (!src) return;

    if (src.startsWith('idb://')) {
      const key = src.replace('idb://', '');
      if (imageCache.has(key)) {
        img.src = imageCache.get(key);
        return;
      }
      try {
        const request = indexedDB.open('PrabhukulDB', 1);
        request.onsuccess = (e) => {
          const db = e.target.result;
          if (db.objectStoreNames.contains('images')) {
            const tx = db.transaction('images', 'readonly');
            const getReq = tx.objectStore('images').get(key);
            getReq.onsuccess = () => {
              if (getReq.result) {
                imageCache.set(key, getReq.result);
                img.src = getReq.result;
              }
            };
          }
        };
      } catch (e) {}
    } else if (src.startsWith('fbd://')) {
      const key = src.replace('fbd://', '');
      if (imageCache.has(key)) {
        img.src = imageCache.get(key);
        return;
      }
      getMediaAssetFromFirestore(key).then(dataUrl => {
        if (dataUrl) {
          imageCache.set(key, dataUrl);
          img.src = dataUrl;
        }
      });
    }
  };

  let debounceTimer = null;
  const pendingImages = new Set();

  const processPendingImages = () => {
    pendingImages.forEach((img) => resolveImage(img));
    pendingImages.clear();
  };

  const observer = new MutationObserver((mutations) => {
    let hasNew = false;
    for (let i = 0; i < mutations.length; i++) {
      const mutation = mutations[i];
      if (mutation.type === 'attributes' && mutation.attributeName === 'src') {
        const src = mutation.target.getAttribute('src');
        if (src && (src.startsWith('idb://') || src.startsWith('fbd://'))) {
          pendingImages.add(mutation.target);
          hasNew = true;
        }
      } else if (mutation.type === 'childList') {
        for (let j = 0; j < mutation.addedNodes.length; j++) {
          const node = mutation.addedNodes[j];
          if (node.tagName === 'IMG') {
            const src = node.getAttribute('src');
            if (src && (src.startsWith('idb://') || src.startsWith('fbd://'))) {
              pendingImages.add(node);
              hasNew = true;
            }
          } else if (node.querySelectorAll) {
            const nested = node.querySelectorAll('img[src^="idb://"], img[src^="fbd://"]');
            for (let k = 0; k < nested.length; k++) {
              pendingImages.add(nested[k]);
              hasNew = true;
            }
          }
        }
      }
    }
    if (hasNew) {
      if (debounceTimer) cancelAnimationFrame(debounceTimer);
      debounceTimer = requestAnimationFrame(processPendingImages);
    }
  });

  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  document.querySelectorAll('img[src^="idb://"], img[src^="fbd://"]').forEach(resolveImage);
}

// Initialize localStorage with initial data if not already set
let isInitialized = false;

export function initDB() {
  if (isInitialized) return;
  isInitialized = true;
  
  if (typeof window !== 'undefined') {
    initImageInterceptor();
    initFirebaseSync();
  }

  let needsProductsReset = false;
  let needsHomepageReset = false;
  
  // Enforce fresh synchronization with accurate canonical catalog product images
  // Bump version to v10 to ensure all devices and browsers immediately receive correct product images
  const canonicalImagesEnforced = localStorage.getItem('pk_canonical_images_locked_v11');
  if (!canonicalImagesEnforced) {
    saveToStorage(STORAGE_KEYS.PRODUCTS, initialProducts);
    localStorage.setItem('pk_canonical_images_locked_v11', 'true');
  }

  // Ensure curated flagship best sellers are consistently enforced across all devices
  if (!localStorage.getItem('pk_bestsellers_curated_v5')) {
    const existingHome = getFromStorage(STORAGE_KEYS.HOMEPAGE);
    if (existingHome) {
      existingHome.bestSellerIds = initialHomeData.bestSellerIds || [11, 16, 20, 4, 26, 23, 27, 32];
      saveToStorage(STORAGE_KEYS.HOMEPAGE, existingHome);
    }
    localStorage.setItem('pk_bestsellers_curated_v5', 'true');
  }

  if (!localStorage.getItem(STORAGE_KEYS.HOMEPAGE)) {
    const finalHomepage = {
      categories: initialHomeData.categories || [],
      bestSellerIds: initialHomeData.bestSellerIds || [],
      promoBanners: initialHomeData.promoBanners || [],
      brandStory: initialHomeData.brandStory || {},
      whyChoose: initialHomeData.whyChoose || [],
      hingBenefits: initialHomeData.hingBenefits || [],
      qualityPoints: initialHomeData.qualityPoints || [],
      processSteps: initialHomeData.processSteps || [],
      testimonials: initialHomeData.testimonials || [],
      certifications: initialHomeData.certifications || [],
      faqs: initialHomeData.faqs || [],
      blogs: initialHomeData.blogs || [],
      contactInfo: initialHomeData.contactInfo || {},
      newsletterContent: initialHomeData.newsletterContent || {},
      finalCTA: initialHomeData.finalCTA || {},
      footerData: initialHomeData.footerData || {},
      aboutContent: {
        heroTitle: "Three Generations. One Legacy.",
        heroSubtitle: "A journey of trust, dedication and a passion for Hing — since 1965.",
        stats: [
          { value: "60+", label: "Years Family Legacy" },
          { value: "3", label: "Generations of Trust" },
          { value: "100%", label: "Pure & Authentic" }
        ],
        storyText: "Shree Prabhukul Hing carries forward a family journey that began in 1965 with Gopal Hing Store, founded by Late Shri Ram Gopal Ji. Led into structured trading with Ram Gopal & Sons in 1985 and full-scale manufacturing in 2000 under Shri Bhagwan Agrawal Ji and Late Shri Dharmendra Kumar Agrawal Ji, today Nakul Singhal carries this heritage forward with Dharmendra Kumar & Sons under the brand Shree Prabhukul Hing.",
        missionTitle: "Our Guiding Values",
        missionText: "Quality, trust, commitment, and relationships. To deliver authentic Hathras Hing and traditional digestives that honor our forefathers' integrity.",
        visionTitle: "Our Vision",
        visionText: "To expand three generations of Hathras craftsmanship across India and international markets, remaining the undisputed gold standard for pure asafoetida."
      },
      hero: {
        title: "Pure Taste, Timeless Tradition",
        subtitle: "Experience premium and authentic asafoetida and spices from Prabhukul — rooted in Hathras, trusted across India.",
        ctaText: "SHOP NOW",
        ctaLink: "/shop",
        secondaryCtaText: "OUR STORY",
        secondaryCtaLink: "/about",
        image: initialHomeData.popHing1 || '/assets/images/hero-pink-box.png',
        features: [
          { icon: "ShieldCheck", text: "Premium Quality" },
          { icon: "Leaf", text: "100% Pure Ingredients" },
          { icon: "Truck", text: "Fast India Delivery" }
        ],
        backgroundVideo: "",
        backgroundVideoMobile: "",
        mobileImage: "",
        isImageManuallyEdited: false
      },
      settings: {
        adminUsername: 'admin',
        adminPassword: 'prabhukul1985',
        currency: '₹',
        shippingFee: 50,
        freeShippingThreshold: 500,
        enableRazorpay: false,
        razorpayKey: '',
        enableWhatsAppOrders: true,
        whatsappNumber: '+91 70172 68682',
        adminAlertPhone: '917017268682',
        themeColor: '#3E0F12',
        siteName: 'Prabhukul'
      },
      sectionVisibility: {
        hero: { enabled: true, heading: "", subtitle: "" },
        categories: { enabled: true, heading: "Shop by Category", subtitle: "Explore our range" },
        bestSellers: { enabled: true, heading: "Our Best Sellers", subtitle: "Most loved products" },
        promoBanners: { enabled: true, heading: "Special Offers", subtitle: "Grab them before they're gone" },
        brandStory: { enabled: true, heading: "The Prabhukul Story", subtitle: "Our Heritage" },
        whyChoose: { enabled: true, heading: "Why Choose Prabhukul", subtitle: "Our Promise" },
        hingBenefits: { enabled: true, heading: "Health Benefits", subtitle: "Why consume Hing?" },
        qualityPoints: { enabled: true, heading: "Our Quality Process", subtitle: "From sourcing to packaging" },
        processSteps: { enabled: true, heading: "How It's Made", subtitle: "The Journey" },
        certifications: { enabled: true, heading: "Certifications & Trust", subtitle: "Quality Assured" },
        testimonials: { enabled: true, heading: "What Our Customers Say", subtitle: "Real Reviews" },
        blogs: { enabled: true, heading: "Latest Articles & Recipes", subtitle: "Read & Learn" },
        faqs: { enabled: true, heading: "Frequently Asked Questions", subtitle: "Clear your doubts" },
        finalCTA: { enabled: true, heading: "Ready to Taste the Difference?", subtitle: "Order Now" },
        contactPreview: { enabled: true, heading: "Contact Us", subtitle: "Reach Out" },
        newsletter: { enabled: true, heading: "Stay Connected with Prabhukul", subtitle: "Stay in the Loop" },
        footer: { enabled: true }
      }
    };
    saveToStorage(STORAGE_KEYS.HOMEPAGE, finalHomepage);
  }

  if (!localStorage.getItem(STORAGE_KEYS.MEDIA)) {
    const defaultMedia = [
      { id: 'logo', name: 'logo.png', url: '/src/assets/images/logo.png', type: 'image/png', size: '86.77 KB', alt: 'Prabhukul Logo' },
      { id: 'super-compound-hing', name: 'super-compound-hing.png', url: '/src/assets/images/super-compound-hing.png', type: 'image/png', size: '172.22 KB', alt: 'Super Compound Hing' },
      { id: 'uploaded-tea-diamond', name: 'uploaded-tea-diamond.jpg', url: '/src/assets/images/uploaded-tea-diamond.jpg', type: 'image/jpeg', size: '108.26 KB', alt: 'Tea Diamond' },
      { id: 'ingredients-composite', name: 'ingredients-composite.png', url: '/src/assets/images/ingredients-composite.png', type: 'image/png', size: '978.02 KB', alt: 'Ingredients Composite' },
      { id: 'about-hing-1', name: 'about-hing-1.jpg', url: '/src/assets/images/about-hing-1.jpg', type: 'image/jpeg', size: '255.09 KB', alt: 'About Hing 1' },
      { id: 'about-hing-2', name: 'about-hing-2.jpg', url: '/src/assets/images/about-hing-2.jpg', type: 'image/jpeg', size: '230.14 KB', alt: 'About Hing 2' },
      { id: 'about-digestives', name: 'about-digestives.jpg', url: '/src/assets/images/about-digestives.jpg', type: 'image/jpeg', size: '161.86 KB', alt: 'About Digestives' },
      { id: 'about-tea', name: 'about-tea.jpg', url: '/src/assets/images/about-tea.jpg', type: 'image/jpeg', size: '139.45 KB', alt: 'About Tea' },
      { id: 'uploaded-hing-compound-benefits', name: 'uploaded-hing-compound-benefits.jpg', url: '/src/assets/images/uploaded-hing-compound-benefits.jpg', type: 'image/jpeg', size: '428.53 KB', alt: 'Hing Compound Benefits' }
    ];
    const combinedMedia = [...defaultMedia, ...galleryMedia];
    localStorage.setItem(STORAGE_KEYS.MEDIA, JSON.stringify(combinedMedia));
  }
}

// Helper getter & setter for generic keys
function getFromStorage(key) {
  return JSON.parse(localStorage.getItem(key));
}

export function saveToStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (storageErr) {
    console.warn("localStorage quota exceeded:", storageErr);
  }
  // Only push to Firebase when an Admin is actively making changes
  if (typeof window !== 'undefined') {
    const isAdmin = sessionStorage.getItem('pk_auth') || window.location.pathname.startsWith('/admin');
    if (isAdmin) {
      if (key === 'pk_products_v2') {
        pushToFirebase("prabhukul", "products", "items", data).catch(() => {});
        window.dispatchEvent(new Event('pk_data_updated'));
      }
      if (key === 'pk_homepage') {
        pushToFirebase("prabhukul", "homepage", "data", data).catch(() => {});
        window.dispatchEvent(new Event('pk_data_updated'));
      }
      if (key === 'pk_media_v2') {
        pushToFirebase("prabhukul", "media", "items", data).catch(() => {});
        window.dispatchEvent(new Event('pk_data_updated'));
      }
    }
  }
}

// ─────────────────────────────────────────────────────────────
// PRODUCTS API - WITH BACKEND PERSISTENCE
// ─────────────────────────────────────────────────────────────

// Automatically sync products from backend into local cache on startup
let isBackendSynced = false;
export async function syncProductsFromBackend(includeAll = true) {
  if (!import.meta.env.VITE_BACKEND_URL) return null;
  try {
    const backendProducts = await fetchProductsFromBackend(includeAll);
    if (Array.isArray(backendProducts) && backendProducts.length > 0) {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(backendProducts));
      isBackendSynced = true;
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('pk_data_updated'));
      }
      return backendProducts;
    }
  } catch (err) {
    console.warn('Backend sync failed:', err);
  }
  return null;
}

if (typeof window !== 'undefined' && import.meta.env.VITE_BACKEND_URL) {
  // Defer backend sync to idle time so initial FCP, LCP and TBT load instantly
  const deferSync = () => syncProductsFromBackend(true);
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(deferSync, { timeout: 3000 });
  } else {
    setTimeout(deferSync, 2000);
  }
}

export function getProducts() {
  initDB();
  const stored = getFromStorage(STORAGE_KEYS.PRODUCTS);
  if (!stored || !Array.isArray(stored) || stored.length === 0) {
    return initialProducts;
  }
  // If the product was manually edited by admin in admin panel (isImageManuallyEdited), respect custom images
  // Otherwise, use canonical catalog images as baseline
  const storedIds = new Set(stored.map((p) => Number(p.id)));
  const missingCanonical = initialProducts.filter((ip) => !storedIds.has(Number(ip.id)));
  const merged = [...stored, ...missingCanonical];

  return merged.map((p) => {
    const canonical = initialProducts.find((ip) => Number(ip.id) === Number(p.id));
    const canonicalImg = canonical?.image || canonical?.images?.[0] || '';
    
    // Check if stored image is valid (non-empty string and not broken idb:// reference)
    const storedImg = p.image || p.images?.[0] || '';
    const isStoredImgValid = Boolean(storedImg && !storedImg.startsWith('idb://'));

    if (p.isImageManuallyEdited && isStoredImgValid) {
      return {
        ...p,
        image: storedImg || canonicalImg,
        images: (p.images && p.images.length > 0) ? p.images : [storedImg || canonicalImg]
      };
    }
    if (canonical && canonical.image) {
      return {
        ...p,
        visible: canonical.category === 'Hing Dana' ? canonical.visible : p.visible,
        image: canonical.image,
        images: (canonical.images && canonical.images.length > 0) ? canonical.images : [canonical.image]
      };
    }
    return {
      ...p,
      image: isStoredImgValid ? storedImg : canonicalImg,
      images: (p.images && p.images.length > 0) ? p.images : (canonicalImg ? [canonicalImg] : [])
    };
  });
}

export async function saveProduct(product) {
  const visibleVal = product.visible !== undefined ? Boolean(product.visible) : true;
  const productPayload = {
    ...product,
    visible: visibleVal,
    price: Number(product.price)
  };

  // 1. Save directly to real backend API
  try {
    const backendSaved = await saveProductToBackend(productPayload);
    if (backendSaved && backendSaved.id) {
      console.log('✓ Product saved to permanent backend DB:', backendSaved.id);
    }
  } catch (backendErr) {
    console.warn('Backend save failed, keeping local fallback:', backendErr);
  }

  // 2. Update local state immediately for instant UI responsiveness
  const items = getProducts();
  if (product.id) {
    const idx = items.findIndex((p) => p.id === Number(product.id));
    if (idx !== -1) {
      items[idx] = { ...items[idx], ...productPayload, id: Number(product.id) };
    }
  } else {
    const newId = items.length > 0 ? Math.max(...items.map(p => p.id)) + 1 : 1;
    items.push({ ...productPayload, id: newId });
  }

  saveToStorage(STORAGE_KEYS.PRODUCTS, items);
  return items;
}

export async function toggleProductStatus(id, visible) {
  // 1. Send update to Backend API
  try {
    await toggleProductStatusOnBackend(id, visible);
    console.log(`✓ Product #${id} status permanently updated to ${visible ? 'ACTIVE' : 'INACTIVE'} in DB.`);
  } catch (err) {
    console.warn('Backend toggle failed, saving locally:', err);
  }

  // 2. Update local state
  const items = getProducts();
  const idx = items.findIndex((p) => p.id === Number(id));
  if (idx !== -1) {
    items[idx] = { ...items[idx], visible: Boolean(visible) };
    saveToStorage(STORAGE_KEYS.PRODUCTS, items);
  }
  return items;
}

export async function deleteProduct(id) {
  // 1. Delete on Backend API
  try {
    await deleteProductOnBackend(id);
    console.log(`✓ Product #${id} deleted from permanent DB.`);
  } catch (err) {
    console.warn('Backend delete failed, removing locally:', err);
  }

  // 2. Remove from local storage
  const items = getProducts();
  const updated = items.filter((p) => p.id !== Number(id));
  saveToStorage(STORAGE_KEYS.PRODUCTS, updated);
  return updated;
}

// ─────────────────────────────────────────────────────────────
// HOMEPAGE BLOCK & CONTENT DATA API (With Draft & Publish Support)
// ─────────────────────────────────────────────────────────────
const HOMEPAGE_DRAFT_KEY = 'pk_homepage_draft';

function isDraftModeRequested(previewDraft = false) {
  if (previewDraft) return true;
  if (typeof window !== 'undefined' && window.location) {
    return window.location.search.includes('preview=draft');
  }
  return false;
}

let _homeDataCache = null;

export function getHomeData(previewDraft = false) {
  initDB();
  if (isDraftModeRequested(previewDraft)) {
    const draft = getFromStorage(HOMEPAGE_DRAFT_KEY);
    if (draft && Object.keys(draft).length > 0) return draft;
  }
  if (_homeDataCache) return _homeDataCache;
  _homeDataCache = getFromStorage(STORAGE_KEYS.HOMEPAGE) || {};
  return _homeDataCache;
}

export function getHomeDraftData() {
  initDB();
  const draft = getFromStorage(HOMEPAGE_DRAFT_KEY);
  if (draft && Object.keys(draft).length > 0) return draft;
  return getFromStorage(STORAGE_KEYS.HOMEPAGE) || {};
}

export function saveHomeDraftData(draftData) {
  saveToStorage(HOMEPAGE_DRAFT_KEY, draftData);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('pk_draft_updated', { detail: draftData }));
  }
}

export function hasHomeDraft() {
  const draft = getFromStorage(HOMEPAGE_DRAFT_KEY);
  return !!(draft && Object.keys(draft).length > 0);
}

export function discardHomeDraft() {
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(HOMEPAGE_DRAFT_KEY);
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('pk_draft_updated', { detail: null }));
  }
}

export function publishHomeDraft() {
  const draft = getHomeDraftData();
  saveHomeData(draft);
  discardHomeDraft();
  return draft;
}

export function saveHomeData(data) {
  saveToStorage(STORAGE_KEYS.HOMEPAGE, data);
}

// Sub-getters & setters for blocks
export function getBlocks(previewDraft = false) {
  const blocks = getHomeData(previewDraft).blocks || {};
  
  // Inject missing socialFeed if it doesn't exist
  if (!blocks.socialFeed) {
    blocks.socialFeed = { 
      enabled: true, 
      heading: "As Seen on Social", 
      video1: "", video2: "", video3: "", video4: "",
      link1: "https://www.instagram.com/reel/DdBr1BetsqC/?stkn=MWQ0MmllaW9wZmhzeA==", 
      link2: "https://www.instagram.com/reel/DdRETySxZyO/?stkn=MXRrbzBzdjQybm0zMg==", 
      link3: "https://www.instagram.com/reel/DdbcXejsuh8/?stkn=dmw2a3N1M3cyN2xo", 
      link4: "https://www.instagram.com/reel/Ddq4SgvOKL8/?stkn=NGttdjVsNHhubGE2"
    };
  }

  // Curated, High-Converting Strategic Default Layout Order (Clean & Focused)
  const defaultOrder = [
    'hero',
    'trustStatsStrip',
    'exploreTopPicks',
    'valueCombos',
    'shopBestsellersCarousel',
    'brandStory',
    'whyChoose',
    'testimonials',
    'certifications',
    'socialFeed',
    'newsletter'
  ];

  // Secondary/Detailed sections (available for separate landing pages or opt-in)
  const secondaryBlocks = [
    'shopByCategory', 'popularHings', 'bestSellers', 'productReviews',
    'hingBenefits', 'ingredientsQuality', 'manufacturingProcess',
    'faqs', 'blogs', 'finalCTA', 'contactPreview'
  ];

  // Ensure default blocks are enabled
  defaultOrder.forEach(key => {
    if (!blocks[key]) {
      blocks[key] = { enabled: true };
    }
  });

  // Keep secondary blocks disabled on homepage by default to prevent clutter
  secondaryBlocks.forEach(key => {
    if (blocks[key] === undefined) {
      blocks[key] = { enabled: false };
    }
  });

  // Force-apply streamlined strategic order for existing visits as well
  if (!localStorage.getItem('pk_layout_streamlined_v4')) {
    blocks.layoutOrder = defaultOrder;
    if (!blocks.valueCombos) blocks.valueCombos = { enabled: true };
    // Set secondary duplicate blocks to false
    secondaryBlocks.forEach(key => {
      if (blocks[key]) blocks[key].enabled = false;
    });
    localStorage.setItem('pk_layout_streamlined_v4', 'true');
    saveHomeData({ ...getHomeData(previewDraft), blocks });
  } else if (!blocks.layoutOrder) {
    blocks.layoutOrder = defaultOrder;
  }
  
  return blocks;
}

export function saveBlocks(blocks) {
  const data = getHomeData();
  data.blocks = blocks;
  saveHomeData(data);
}

// Sub-getters & setters for categories
export function getCategories() {
  return getHomeData().categories || [];
}

export function saveCategories(categories) {
  const data = getHomeData();
  data.categories = categories;
  saveHomeData(data);
}

// Sub-getters & setters for best seller IDs
export function getBestSellerIds() {
  const ids = getHomeData().bestSellerIds;
  if (Array.isArray(ids) && ids.length > 0) return ids;
  return initialHomeData.bestSellerIds || [11, 16, 20, 4, 26, 23, 27, 32];
}

export function saveBestSellerIds(ids) {
  const data = getHomeData();
  data.bestSellerIds = ids;
  saveHomeData(data);
}

// Sub-getters & setters for blogs
export function getBlogs() {
  return getHomeData().blogs || [];
}

export function saveBlogs(blogs) {
  const data = getHomeData();
  data.blogs = blogs;
  saveHomeData(data);
}

// Sub-getters & setters for FAQs
export function getFAQs() {
  return getHomeData().faqs || [];
}

export function saveFAQs(faqs) {
  const data = getHomeData();
  data.faqs = faqs;
  saveHomeData(data);
}

// Sub-getters & setters for Testimonials
export function getTestimonials() {
  return getHomeData().testimonials || [];
}

export function saveTestimonials(testimonials) {
  const data = getHomeData();
  data.testimonials = testimonials;
  saveHomeData(data);
}

// Sub-getters & setters for Contact Info
export function getContactInfo() {
  return getHomeData().contactInfo || {};
}

export function saveContactInfo(info) {
  const data = getHomeData();
  data.contactInfo = info;
  saveHomeData(data);
}

// Sub-getters & setters for Footer Settings
export function getFooterSettings() {
  return getHomeData().footerData || {};
}

export function saveFooterSettings(footerData) {
  const data = getHomeData();
  data.footerData = footerData;
  saveHomeData(data);
}

// Sub-getters & setters for About Content
export function getAboutContent() {
  return getHomeData().aboutContent || {};
}

export function saveAboutContent(content) {
  const data = getHomeData();
  data.aboutContent = content;
  saveHomeData(data);
}

// ─────────────────────────────────────────────────────────────
// MEDIA LIBRARY API
// ─────────────────────────────────────────────────────────────
export function getMedia() {
  initDB();
  return getFromStorage(STORAGE_KEYS.MEDIA) || [];
}

export function uploadMedia(file) {
  const items = getMedia();
  const newMedia = {
    id: 'media_' + Date.now(),
    name: file.name,
    url: file.url, // Base64 encoded or direct object url
    type: file.type,
    size: file.size,
    alt: file.alt || file.name
  };
  items.push(newMedia);
  // Keep only the most recent 25 media items to strictly stay within Firestore 1MB limits
  const trimmedItems = items.length > 25 ? items.slice(-25) : items;
  saveToStorage(STORAGE_KEYS.MEDIA, trimmedItems);
  return trimmedItems;
}

export function renameMedia(id, newName, newAlt) {
  const items = getMedia();
  const idx = items.findIndex((m) => m.id === id);
  if (idx !== -1) {
    items[idx].name = newName;
    items[idx].alt = newAlt || items[idx].alt;
    saveToStorage(STORAGE_KEYS.MEDIA, items);
  }
  return items;
}

export function deleteMedia(id) {
  const items = getMedia();
  const updated = items.filter((m) => m.id !== id);
  saveToStorage(STORAGE_KEYS.MEDIA, updated);
  return updated;
}

// ─────────────────────────────────────────────────────────────
// AUTHENTICATION & SESSION MANAGEMENT API
// ─────────────────────────────────────────────────────────────
const SESSION_TIMEOUT_MS = 10 * 60 * 1000; // 10 Minutes Inactivity Logout

export function checkAuth() {
  if (typeof window === 'undefined') return false;
  
  // Clean legacy persistent auth key so closing browser forces relogin
  if (localStorage.getItem(STORAGE_KEYS.AUTH)) {
    localStorage.removeItem(STORAGE_KEYS.AUTH);
  }

  const session = sessionStorage.getItem(STORAGE_KEYS.AUTH);
  if (!session) return false;

  const lastActivity = parseInt(sessionStorage.getItem('pk_admin_last_activity') || '0', 10);
  const now = Date.now();

  // If inactive for more than 10 minutes, automatically log out
  if (!lastActivity || now - lastActivity > SESSION_TIMEOUT_MS) {
    logout();
    return false;
  }

  // Update activity timestamp
  sessionStorage.setItem('pk_admin_last_activity', now.toString());
  return true;
}

export function updateAdminActivity() {
  if (typeof window !== 'undefined' && sessionStorage.getItem(STORAGE_KEYS.AUTH)) {
    sessionStorage.setItem('pk_admin_last_activity', Date.now().toString());
  }
}

export function login(username, password) {
  const settings = getHomeData()?.settings || {};
  const validUser = settings.adminUsername || 'admin';
  const validPass = settings.adminPassword || 'prabhukul1985';
  if (username === validUser && password === validPass) {
    // Stored in sessionStorage so browser/tab close automatically clears session!
    sessionStorage.setItem(STORAGE_KEYS.AUTH, 'true');
    sessionStorage.setItem('pk_admin_last_activity', Date.now().toString());
    localStorage.removeItem(STORAGE_KEYS.AUTH); // Ensure not persisted
    return true;
  }
  return false;
}

export function logout() {
  if (typeof window !== 'undefined') {
    sessionStorage.removeItem(STORAGE_KEYS.AUTH);
    sessionStorage.removeItem('pk_admin_last_activity');
    localStorage.removeItem(STORAGE_KEYS.AUTH);
  }
}

export function getAdminSettings() {
  const data = getHomeData();
  const settings = data.settings || {};
  return {
    adminUsername: settings.adminUsername || 'admin',
    adminPassword: settings.adminPassword || 'prabhukul1985',
    siteTitle: settings.siteTitle || 'Prabhukul – Indian Heritage Food Brand',
    ...settings,
    // Always enforce the latest business WhatsApp number and Shiprocket credentials
    whatsappNumber: '+91 70172 68682',
    adminAlertPhone: '917017268682',
    shiprocketEmail: (settings.shiprocketEmail && !settings.shiprocketEmail.includes('prabhukulhathras')) ? settings.shiprocketEmail : 'shreeprabhukul@gmail.com',
    shiprocketPassword: settings.shiprocketPassword || 'F@OR%Y175pMzbtCLx&Wcx&8#$tSxG6iH',
    shiprocketPickupLocation: settings.shiprocketPickupLocation || 'Primary',
    shiprocketChannelId: (settings.shiprocketChannelId && settings.shiprocketChannelId.length <= 8) ? settings.shiprocketChannelId : '8495085'
  };
}

export function saveAdminSettings(settings) {
  const data = getHomeData();
  data.settings = settings;
  saveHomeData(data);
}


if (typeof window !== 'undefined') {
  window.addEventListener('pk_force_sync', async () => {
    console.log("Forcing manual sync to Firebase...");
    try {
      const p = localStorage.getItem('pk_products_v2');
      if (p) await pushToFirebase("prabhukul", "products", "items", JSON.parse(p));
      
      const h = localStorage.getItem('pk_homepage');
      if (h) await pushToFirebase("prabhukul", "homepage", "data", JSON.parse(h));
      
      const m = localStorage.getItem('pk_media_v2');
      if (m) await pushToFirebase("prabhukul", "media", "items", JSON.parse(m));
      
      console.log("Manual sync completed!");
      alert("Manual Sync to Firebase Completed Successfully!");
    } catch(err) {
      console.error("Force sync failed", err);
      alert("Force sync failed: " + err.message);
    }
  });
}
