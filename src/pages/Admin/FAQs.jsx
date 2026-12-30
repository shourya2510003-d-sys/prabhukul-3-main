import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  Check,
  AlertCircle,
  Upload,
  Search,
  Archive,
  Eye,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  getAllFAQs,
  createFAQ,
  updateFAQ,
  deleteFAQ,
  importFAQsFromCSV,
  detectDuplicateQuestions,
  validateFAQSchema,
} from '../../services/faqService';
import { FAQ_CATEGORIES } from '../../data/faqBank';
import { products as catalogProducts } from '../../data/catalog';
import { hingKnowledgeBlogs } from '../../data/hingKnowledgeBlogs';

export default function FAQs() {
  const [faqs, setFaqs] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState(null);
  const [previewFaq, setPreviewFaq] = useState(null);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [formFields, setFormFields] = useState({
    question: '',
    answer: '',
    category: 'Hing Products',
    status: 'draft',
    priority: 50,
    relatedProductIds: [],
    relatedArticleIds: [],
    needsReview: false,
  });

  const loadData = () => {
    setFaqs(getAllFAQs());
  };

  useEffect(() => {
    loadData();
  }, []);

  const stats = useMemo(() => {
    return {
      total: faqs.length,
      published: faqs.filter((f) => f.status === 'published').length,
      draft: faqs.filter((f) => f.status === 'draft').length,
      archived: faqs.filter((f) => f.status === 'archived').length,
      needsReview: faqs.filter((f) => f.needsReview).length,
    };
  }, [faqs]);

  const duplicates = useMemo(() => detectDuplicateQuestions(faqs), [faqs]);

  const filteredFaqs = useMemo(() => {
    return faqs.filter((f) => {
      if (statusFilter === 'review' && !f.needsReview) return false;
      if (statusFilter !== 'all' && statusFilter !== 'review' && f.status !== statusFilter) {
        return false;
      }
      if (categoryFilter !== 'All' && f.category !== categoryFilter) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        (f.question || '').toLowerCase().includes(q) ||
        (f.answer || '').toLowerCase().includes(q) ||
        (f.id || '').toLowerCase().includes(q) ||
        (f.productHint || '').toLowerCase().includes(q)
      );
    });
  }, [faqs, statusFilter, categoryFilter, search]);

  const notify = (msg) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(''), 3500);
  };

  const handleOpenAdd = () => {
    setEditingFaq(null);
    setFormFields({
      question: '',
      answer: '',
      category: 'Hing Products',
      status: 'draft',
      priority: 50,
      relatedProductIds: [],
      relatedArticleIds: [],
      needsReview: false,
    });
    setError('');
    setIsFormOpen(true);
  };

  const handleOpenEdit = (f) => {
    setEditingFaq(f);
    setFormFields({
      question: f.question || '',
      answer: f.answer || '',
      category: f.category || 'Hing Products',
      status: f.status || 'draft',
      priority: f.priority || 50,
      relatedProductIds: f.relatedProductIds || [],
      relatedArticleIds: f.relatedArticleIds || [],
      needsReview: Boolean(f.needsReview),
    });
    setError('');
    setIsFormOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!formFields.question.trim()) {
      setError('Question is required.');
      return;
    }
    if (formFields.status === 'published' && !formFields.answer.trim()) {
      setError('Cannot publish an FAQ without a complete answer.');
      return;
    }
    if (editingFaq) {
      updateFAQ(editingFaq.id, formFields);
      notify(`Updated ${editingFaq.id}`);
    } else {
      createFAQ(formFields);
      notify('Created new FAQ');
    }
    loadData();
    setIsFormOpen(false);
  };

  const handleTogglePublish = (f) => {
    if (f.status !== 'published' && (!f.answer || !f.answer.trim())) {
      setError(`Cannot publish ${f.id}: please write and approve an answer first.`);
      setTimeout(() => setError(''), 4000);
      return;
    }
    const nextStatus = f.status === 'published' ? 'draft' : 'published';
    updateFAQ(f.id, { status: nextStatus, needsReview: false });
    loadData();
    notify(`${f.id} marked as ${nextStatus}.`);
  };

  const handleArchive = (id) => {
    updateFAQ(id, { status: 'archived' });
    loadData();
    notify(`${id} archived.`);
  };

  const handleDelete = (id) => {
    if (window.confirm(`Delete ${id} permanently?`)) {
      deleteFAQ(id);
      loadData();
      notify(`${id} deleted.`);
    }
  };

  const handleCSVUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const res = importFAQsFromCSV(ev.target?.result || '');
      loadData();
      notify(
        `CSV Import: ${res.imported} imported as DRAFTS, ${res.skipped} skipped, ${res.flagged} flagged for review.`
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2D0B0C]">FAQ Knowledge Manager</h1>
          <p className="text-xs text-[#5C534E]">
            Manage product FAQs, category FAQs, CSV drafts, and schema validation.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="px-3.5 py-2 rounded-lg border border-[#D4A64A] bg-white text-xs font-semibold text-[#2D0B0C] hover:bg-[#FAF6F0] cursor-pointer inline-flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" />
            <span>Import CSV (Drafts)</span>
            <input type="file" accept=".csv" onChange={handleCSVUpload} className="hidden" />
          </label>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-4 py-2 rounded-lg bg-[#8D1B1C] text-white text-xs font-semibold hover:bg-[#6c1415] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add New FAQ
          </button>
        </div>
      </div>

      {/* Alerts */}
      {success && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {duplicates.length > 0 && (
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{duplicates.length} duplicate question(s) detected. Review before publishing.</span>
        </div>
      )}

      {/* Dashboard Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-4 rounded-xl bg-white border border-stone-200">
          <p className="text-[11px] text-stone-500 uppercase font-semibold">Total FAQs</p>
          <p className="text-2xl font-bold text-[#2D0B0C]">{stats.total}</p>
        </div>
        <div className="p-4 rounded-xl bg-white border border-emerald-200">
          <p className="text-[11px] text-emerald-700 uppercase font-semibold">Published</p>
          <p className="text-2xl font-bold text-emerald-700">{stats.published}</p>
        </div>
        <div className="p-4 rounded-xl bg-white border border-amber-200">
          <p className="text-[11px] text-amber-700 uppercase font-semibold">Drafts</p>
          <p className="text-2xl font-bold text-amber-700">{stats.draft}</p>
        </div>
        <div className="p-4 rounded-xl bg-white border border-red-200">
          <p className="text-[11px] text-red-700 uppercase font-semibold">Needs Review</p>
          <p className="text-2xl font-bold text-red-700">{stats.needsReview}</p>
        </div>
        <div className="p-4 rounded-xl bg-white border border-stone-200">
          <p className="text-[11px] text-stone-500 uppercase font-semibold">Archived</p>
          <p className="text-2xl font-bold text-stone-600">{stats.archived}</p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-wrap gap-3 bg-white p-3 rounded-xl border border-stone-200">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID, question, answer, or SKU hint..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-stone-200 rounded-lg"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs border border-stone-200 rounded-lg bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
          <option value="review">Needs Review</option>
          <option value="archived">Archived</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 text-xs border border-stone-200 rounded-lg bg-white"
        >
          <option value="All">All Categories</option>
          {FAQ_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* FAQ Table */}
      <div className="bg-white rounded-xl border border-stone-200 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#FAF6F0] text-[#2D0B0C] border-b border-stone-200">
            <tr>
              <th className="p-3 font-bold">ID</th>
              <th className="p-3 font-bold">Question &amp; Mapping</th>
              <th className="p-3 font-bold">Category</th>
              <th className="p-3 font-bold">Status / Schema</th>
              <th className="p-3 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {filteredFaqs.slice(0, 60).map((f) => {
              const validation = validateFAQSchema(f);
              return (
                <tr key={f.id} className="hover:bg-stone-50">
                  <td className="p-3 font-mono font-semibold text-[#8D1B1C] whitespace-nowrap">
                    {f.id}
                  </td>
                  <td className="p-3 max-w-md">
                    <p className="font-semibold text-[#2D0B0C]">{f.question}</p>
                    <p className="text-[11px] text-stone-500 line-clamp-1 mt-0.5">
                      {f.answer || 'No answer yet (Draft)'}
                    </p>
                    {f.productHint && (
                      <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded bg-stone-100 text-stone-600">
                        SKU Hint: {f.productHint}
                      </span>
                    )}
                  </td>
                  <td className="p-3 whitespace-nowrap">{f.category}</td>
                  <td className="p-3 space-y-1">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        f.status === 'published'
                          ? 'bg-emerald-100 text-emerald-800'
                          : f.status === 'archived'
                          ? 'bg-stone-200 text-stone-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {f.status}
                    </span>
                    {!validation.valid && (
                      <p className="text-[10px] text-red-600">{validation.errors[0]}</p>
                    )}
                  </td>
                  <td className="p-3 text-right whitespace-nowrap space-x-1">
                    <button
                      type="button"
                      onClick={() => setPreviewFaq(f)}
                      className="p-1.5 rounded hover:bg-stone-100 text-stone-600"
                      title="Preview"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(f)}
                      className="p-1.5 rounded hover:bg-stone-100 text-blue-600"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(f)}
                      className="p-1.5 rounded hover:bg-stone-100 text-emerald-600"
                      title={f.status === 'published' ? 'Unpublish' : 'Publish'}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleArchive(f.id)}
                      className="p-1.5 rounded hover:bg-stone-100 text-amber-600"
                      title="Archive"
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(f.id)}
                      className="p-1.5 rounded hover:bg-stone-100 text-red-600"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filteredFaqs.length > 60 && (
          <p className="p-3 text-center text-xs text-stone-500 border-t">
            Showing first 60 of {filteredFaqs.length} matching FAQs. Use search or filters to narrow down.
          </p>
        )}
      </div>

      {/* Add/Edit Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl"
          >
            <h2 className="text-lg font-bold text-[#2D0B0C]">
              {editingFaq ? `Edit ${editingFaq.id}` : 'Add New FAQ'}
            </h2>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700">Question *</label>
              <input
                type="text"
                value={formFields.question}
                onChange={(e) => setFormFields({ ...formFields, question: e.target.value })}
                className="w-full p-2.5 text-sm border border-stone-300 rounded-lg"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-stone-700">
                Answer (Required before publishing)
              </label>
              <textarea
                rows={4}
                value={formFields.answer}
                onChange={(e) => setFormFields({ ...formFields, answer: e.target.value })}
                className="w-full p-2.5 text-sm border border-stone-300 rounded-lg"
                placeholder="Write a factually accurate, label-consistent answer..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-semibold text-stone-700">Category</label>
                <select
                  value={formFields.category}
                  onChange={(e) => setFormFields({ ...formFields, category: e.target.value })}
                  className="w-full p-2 text-xs border border-stone-300 rounded-lg"
                >
                  {FAQ_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-700">Status</label>
                <select
                  value={formFields.status}
                  onChange={(e) => setFormFields({ ...formFields, status: e.target.value })}
                  className="w-full p-2 text-xs border border-stone-300 rounded-lg"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-stone-700">Priority</label>
                <input
                  type="number"
                  value={formFields.priority}
                  onChange={(e) =>
                    setFormFields({ ...formFields, priority: Number(e.target.value) })
                  }
                  className="w-full p-2 text-xs border border-stone-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-stone-700">
                Map to Products (Hold Cmd/Ctrl for multiple)
              </label>
              <select
                multiple
                value={formFields.relatedProductIds.map(String)}
                onChange={(e) => {
                  const vals = Array.from(e.target.selectedOptions, (o) => Number(o.value));
                  setFormFields({ ...formFields, relatedProductIds: vals });
                }}
                className="w-full p-2 text-xs border border-stone-300 rounded-lg h-28"
              >
                {catalogProducts.slice(0, 40).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name || p.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-stone-700">
                Map to Hing Knowledge Articles
              </label>
              <select
                multiple
                value={formFields.relatedArticleIds.map(String)}
                onChange={(e) => {
                  const vals = Array.from(e.target.selectedOptions, (o) => Number(o.value));
                  setFormFields({ ...formFields, relatedArticleIds: vals });
                }}
                className="w-full p-2 text-xs border border-stone-300 rounded-lg h-24"
              >
                {hingKnowledgeBlogs.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-stone-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#8D1B1C] text-white"
              >
                Save FAQ
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Preview Modal */}
      {previewFaq && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setPreviewFaq(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#FAF4EB] text-[#8D1B1C]">
              {previewFaq.category} • {previewFaq.status}
            </span>
            <h3 className="text-base font-bold text-[#2D0B0C]">{previewFaq.question}</h3>
            <p className="text-sm text-[#5C534E]">
              {previewFaq.answer || 'Draft — No answer written yet.'}
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewFaq(null)}
                className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-stone-100"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
