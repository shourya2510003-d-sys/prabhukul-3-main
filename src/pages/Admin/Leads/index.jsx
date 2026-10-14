import React, { useState, useEffect } from 'react';
import { 
  Users, Search, Download, Filter, Eye, Phone, Mail, MapPin, 
  Clock, CheckCircle2, MessageSquare, AlertCircle, RefreshCw,
  Trash2, ExternalLink, Calendar, Building2, Tag, ShieldAlert,
  Flame, Sparkles, UserCheck, Check, Edit2, Save
} from 'lucide-react';
import { db } from '../../../services/firebase';
import { 
  collection, getDocs, orderBy, query, doc, updateDoc, deleteDoc 
} from 'firebase/firestore';

const CATEGORY_NAMES = {
  ALL: 'All Categories',
  HOME_CUSTOMER: '1. Home Customer',
  HOME_PARTNER: '2. Home Partner',
  RETAILER: '3. Retailer',
  HORECA: '4. HoReCa Food-service',
  WHOLESALE_BULK: '5. Wholesale / Bulk',
  DISTRIBUTOR_SUPER_STOCKIST: '6. Distributor / Stockist',
  EXPORT: '7. Export Buyer',
  PRIVATE_LABEL: '8. Private / White Label',
  RAW_HING: '9. Raw Hing Material',
  GENERAL_ENQUIRY: '10. General / Help Me Choose'
};

const STATUS_PIPELINE = [
  'New',
  'Contact Attempted',
  'Connected',
  'Qualified',
  'Details/Quotation Shared',
  'Negotiation/Sample Evaluation',
  'Converted',
  'Lost',
  'Nurture'
];

const LOST_REASONS = [
  'Price / Margin Expectation',
  'Territory Unavailable',
  'Quantity Mismatch (Below MOQ)',
  'No Response after 3+ attempts',
  'Competitor Chosen',
  'Timing / Project Postponed',
  'Other Reason'
];

const TEAM_MEMBERS = [
  'Unassigned',
  'Shourya (Sales Head)',
  'Pradeep (B2B & Wholesale)',
  'Neha (Partner & Retail)',
  'Anand (Factory & Raw Materials)',
  'Export Commercial Desk'
];

const PRIORITY_BADGES = {
  HOT: 'bg-rose-500 text-white border-rose-600 animate-pulse',
  WARM: 'bg-amber-500 text-white border-amber-600',
  NURTURE: 'bg-slate-500 text-white border-slate-600'
};

export default function AdminLeads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [selectedLead, setSelectedLead] = useState(null);
  
  // Note inputs
  const [noteInput, setNoteInput] = useState('');
  const [nextFollowUpDate, setNextFollowUpDate] = useState('');
  const [lostReasonInput, setLostReasonInput] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      let leadsData = [];
      try {
        const q = query(collection(db, 'leads'), orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        leadsData = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      } catch (err) {
        // Fallback without index
        const snap = await getDocs(collection(db, 'leads'));
        leadsData = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        leadsData.sort((a, b) => {
          const tA = a.createdAt?.seconds || 0;
          const tB = b.createdAt?.seconds || 0;
          return tB - tA;
        });
      }
      setLeads(leadsData);
    } catch (e) {
      console.error('Error fetching leads:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleUpdateField = async (leadId, fieldName, value) => {
    try {
      setUpdating(true);
      await updateDoc(doc(db, 'leads', leadId), { [fieldName]: value });
      setLeads(prev => prev.map(l => l.id === leadId ? { ...l, [fieldName]: value } : l));
      if (selectedLead && selectedLead.id === leadId) {
        setSelectedLead(prev => ({ ...prev, [fieldName]: value }));
      }
    } catch (err) {
      alert(`Failed to update ${fieldName}`);
    } finally {
      setUpdating(false);
    }
  };

  const handleAddNote = async (leadId) => {
    if (!noteInput.trim()) return;
    try {
      setUpdating(true);
      const noteEntry = {
        text: noteInput.trim(),
        createdAt: new Date().toISOString(),
        author: 'Admin'
      };
      const lead = leads.find(l => l.id === leadId);
      const updatedNotes = [...(lead.followUpNotes || []), noteEntry];

      const updatePayload = { followUpNotes: updatedNotes };
      if (nextFollowUpDate) {
        updatePayload.nextFollowUpDate = nextFollowUpDate;
      }

      await updateDoc(doc(db, 'leads', leadId), updatePayload);
      setLeads(prev => prev.map(l => l.id === leadId ? { ...l, ...updatePayload } : l));
      if (selectedLead && selectedLead.id === leadId) {
        setSelectedLead(prev => ({ ...prev, ...updatePayload }));
      }
      setNoteInput('');
    } catch (err) {
      alert('Failed to save follow-up note');
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteLead = async (leadId) => {
    if (!window.confirm('Are you sure you want to delete this enquiry permanently?')) return;
    try {
      await deleteDoc(doc(db, 'leads', leadId));
      setLeads(prev => prev.filter(l => l.id !== leadId));
      if (selectedLead?.id === leadId) setSelectedLead(null);
    } catch (err) {
      alert('Failed to delete lead');
    }
  };

  // Check duplicate phone warning
  const duplicatePhoneMap = leads.reduce((acc, l) => {
    if (l.phone) {
      const p = l.phone.replace(/[^0-9]/g, '');
      acc[p] = (acc[p] || 0) + 1;
    }
    return acc;
  }, {});

  const handleExportCSV = () => {
    if (leads.length === 0) {
      alert('No leads to export');
      return;
    }
    const headers = [
      'Lead ID', 'Submission Date', 'Category Tag', 'Category Name', 'Priority', 'Score',
      'Customer Name', 'Phone', 'Email', 'Business Name', 'City', 'State', 'Country',
      'Status Pipeline', 'Assigned Owner', 'Next Followup', 'Lost Reason', 'Lead Details'
    ];
    const rows = filteredLeads.map(l => [
      l.enquiryId || l.id,
      l.submittedAtFormatted || '',
      l.category || '',
      `"${(l.categoryTitle || '').replace(/"/g, '""')}"`,
      l.leadPriority || 'NURTURE',
      l.leadScore || 0,
      `"${(l.name || '').replace(/"/g, '""')}"`,
      `"${(l.phone || '').replace(/"/g, '""')}"`,
      `"${(l.email || '').replace(/"/g, '""')}"`,
      `"${(l.businessName || '').replace(/"/g, '""')}"`,
      `"${(l.city || '').replace(/"/g, '""')}"`,
      `"${(l.state || '').replace(/"/g, '""')}"`,
      `"${(l.country || '').replace(/"/g, '""')}"`,
      l.status || 'New',
      l.assignedTo || 'Unassigned',
      l.nextFollowUpDate || '',
      `"${(l.lostReason || '').replace(/"/g, '""')}"`,
      `"${JSON.stringify(l).replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `prabhukul_leads_crm_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredLeads = leads.filter(l => {
    const matchCategory = categoryFilter === 'ALL' || l.category === categoryFilter;
    const matchStatus = statusFilter === 'ALL' || (l.status || 'New') === statusFilter;
    const matchPriority = priorityFilter === 'ALL' || (l.leadPriority || 'NURTURE') === priorityFilter;
    const searchLow = searchTerm.toLowerCase();
    const matchSearch = !searchTerm || (
      (l.name && l.name.toLowerCase().includes(searchLow)) ||
      (l.phone && l.phone.toLowerCase().includes(searchLow)) ||
      (l.city && l.city.toLowerCase().includes(searchLow)) ||
      (l.businessName && l.businessName.toLowerCase().includes(searchLow)) ||
      (l.enquiryId && l.enquiryId.toLowerCase().includes(searchLow))
    );
    return matchCategory && matchStatus && matchPriority && matchSearch;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Header */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-[#E8DDD0] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#8D1B1C]/10 flex items-center justify-center border border-[#8D1B1C]/20">
            <Users className="w-6 h-6 text-[#8D1B1C]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-serif text-[#2D0B0C]">Lead Qualification & CRM System</h1>
            <p className="text-xs text-gray-500">Capture, score, route & convert B2B, Retail, Partner & Export enquiries</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchLeads}
            disabled={loading}
            className="p-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors flex items-center gap-1.5 text-xs font-semibold"
            title="Refresh Leads"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-xl bg-[#8D1B1C] hover:bg-[#6c1415] text-[#FAF6F0] font-bold text-xs uppercase tracking-wider transition-colors flex items-center gap-2 shadow-sm"
          >
            <Download className="w-4 h-4" /> Export CRM / Excel
          </button>
        </div>
      </div>

      {/* Stats Counter Bar with Lead Priority Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#E8DDD0] shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Total Enquiries</p>
          <p className="text-2xl font-bold text-[#2D0B0C] mt-1">{leads.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E8DDD0] shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-rose-600 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 fill-rose-500" /> HOT Priority Leads
          </p>
          <p className="text-2xl font-bold text-rose-600 mt-1">
            {leads.filter(l => l.leadPriority === 'HOT').length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E8DDD0] shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600">WARM Leads</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">
            {leads.filter(l => l.leadPriority === 'WARM').length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E8DDD0] shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Converted Clients</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            {leads.filter(l => l.status === 'Converted').length}
          </p>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-[#E8DDD0] shadow-sm flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Search by Name, Phone, Firm, City, Lead ID..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-xs focus:border-[#8D1B1C] outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-gray-500 font-semibold">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </div>
          
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 bg-gray-50 focus:border-[#8D1B1C] outline-none"
          >
            {Object.entries(CATEGORY_NAMES).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={e => setPriorityFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 bg-gray-50 focus:border-[#8D1B1C] outline-none"
          >
            <option value="ALL">All Priorities</option>
            <option value="HOT">🔥 HOT</option>
            <option value="WARM">⚡ WARM</option>
            <option value="NURTURE">🌱 NURTURE</option>
          </select>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 bg-gray-50 focus:border-[#8D1B1C] outline-none"
          >
            <option value="ALL">All Status</option>
            {STATUS_PIPELINE.map(st => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Leads Table & Details View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Table View (Left 2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-[#E8DDD0] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs whitespace-nowrap">
              <thead className="bg-[#FAF6F0] text-gray-600 font-semibold uppercase tracking-wider border-b border-[#E8DDD0]">
                <tr>
                  <th className="px-4 py-3.5">Priority</th>
                  <th className="px-4 py-3.5">Lead ID / Date</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Contact & Business</th>
                  <th className="px-4 py-3.5">Status Pipeline</th>
                  <th className="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="text-center py-12 text-gray-400">Loading CRM enquiries...</td>
                  </tr>
                ) : filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-12 text-gray-400">No matching leads found</td>
                  </tr>
                ) : (
                  filteredLeads.map(lead => {
                    const isSelected = selectedLead?.id === lead.id;
                    const priorityClass = PRIORITY_BADGES[lead.leadPriority] || PRIORITY_BADGES.NURTURE;
                    const cleanPhone = (lead.phone || '').replace(/[^0-9]/g, '');
                    const isDuplicate = cleanPhone && (duplicatePhoneMap[cleanPhone] > 1);

                    return (
                      <tr 
                        key={lead.id}
                        onClick={() => setSelectedLead(lead)}
                        className={`hover:bg-gray-50/80 cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#8D1B1C]/5' : ''
                        }`}
                      >
                        <td className="px-4 py-3.5">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase shadow-sm ${priorityClass}`}>
                            {lead.leadPriority === 'HOT' && <Flame className="w-3 h-3 fill-white" />}
                            {lead.leadPriority || 'NURTURE'}
                          </span>
                        </td>

                        <td className="px-4 py-3.5">
                          <p className="font-mono font-bold text-[#8D1B1C]">{lead.enquiryId || lead.id.substring(0, 8)}</p>
                          <p className="text-[10px] text-gray-400 mt-0.5">{lead.submittedAtFormatted || 'Recent'}</p>
                        </td>

                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#FAF6F0] text-[#2D0B0C] border border-[#E8DDD0]">
                            {lead.categoryTitle || lead.category || 'General'}
                          </span>
                        </td>

                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1.5">
                            <p className="font-bold text-gray-800">{lead.name || 'Anonymous'}</p>
                            {isDuplicate && (
                              <span className="text-[9px] bg-amber-100 text-amber-700 font-bold px-1.5 py-0.5 rounded border border-amber-300" title="Multiple enquiries with this phone">
                                Repeat
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-gray-500 font-mono mt-0.5">{lead.phone || '-'}</p>
                          {lead.businessName && (
                            <p className="text-[10px] text-[#C8922A] font-semibold">{lead.businessName}</p>
                          )}
                        </td>

                        <td className="px-4 py-3.5" onClick={e => e.stopPropagation()}>
                          <select
                            value={lead.status || 'New'}
                            onChange={e => handleUpdateField(lead.id, 'status', e.target.value)}
                            className="text-[10px] font-bold px-2 py-1 rounded-full border border-gray-300 focus:outline-none bg-white shadow-sm"
                          >
                            {STATUS_PIPELINE.map(st => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                        </td>

                        <td className="px-4 py-3.5 text-right" onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => setSelectedLead(lead)}
                            className="p-1.5 text-gray-400 hover:text-[#8D1B1C] transition-colors rounded-lg hover:bg-white"
                            title="View details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Lead Detailed Management Panel (Right 1 col) */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#E8DDD0] p-6 flex flex-col justify-between">
          {selectedLead ? (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between pb-4 border-b border-gray-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#8D1B1C]/10 text-[#8D1B1C] uppercase font-mono">
                      {selectedLead.enquiryId || selectedLead.id}
                    </span>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${PRIORITY_BADGES[selectedLead.leadPriority] || PRIORITY_BADGES.NURTURE}`}>
                      {selectedLead.leadPriority || 'NURTURE'} ({selectedLead.leadScore || 0}/100)
                    </span>
                  </div>
                  <h3 className="text-lg font-serif font-bold text-[#2D0B0C] mt-2">
                    {selectedLead.name}
                  </h3>
                  <p className="text-xs text-[#C8922A] font-semibold">
                    {selectedLead.categoryTitle || selectedLead.category}
                  </p>
                </div>
                <button
                  onClick={() => handleDeleteLead(selectedLead.id)}
                  className="p-2 text-gray-400 hover:text-rose-600 transition-colors rounded-lg hover:bg-rose-50"
                  title="Delete Lead"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Lead Assignment & Priority Override */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-500 block mb-1">Assigned Owner</label>
                  <select
                    value={selectedLead.assignedTo || 'Unassigned'}
                    onChange={e => handleUpdateField(selectedLead.id, 'assignedTo', e.target.value)}
                    className="w-full p-2 border rounded-lg text-xs bg-gray-50 outline-none"
                  >
                    {TEAM_MEMBERS.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-500 block mb-1">Priority Override</label>
                  <select
                    value={selectedLead.leadPriority || 'NURTURE'}
                    onChange={e => handleUpdateField(selectedLead.id, 'leadPriority', e.target.value)}
                    className="w-full p-2 border rounded-lg text-xs bg-gray-50 outline-none"
                  >
                    <option value="HOT">HOT</option>
                    <option value="WARM">WARM</option>
                    <option value="NURTURE">NURTURE</option>
                  </select>
                </div>
              </div>

              {/* Direct Quick WhatsApp & Phone Buttons */}
              <div className="grid grid-cols-2 gap-2">
                {selectedLead.phone && (
                  <a
                    href={`https://wa.me/${selectedLead.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Namaste ${selectedLead.name}, thank you for contacting Prabhukul regarding ${selectedLead.categoryTitle || 'our products'} (Ref: ${selectedLead.enquiryId}).`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors border border-emerald-200"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
                  </a>
                )}
                {selectedLead.phone && (
                  <a
                    href={`tel:${selectedLead.phone}`}
                    className="p-2.5 rounded-xl bg-[#FAF6F0] text-[#8D1B1C] hover:bg-[#8D1B1C]/10 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors border border-[#E8DDD0]"
                  >
                    <Phone className="w-3.5 h-3.5" /> Direct Call
                  </a>
                )}
              </div>

              {/* Status Pipeline & Lost Reason */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-500 block mb-1">Pipeline Stage</label>
                <select
                  value={selectedLead.status || 'New'}
                  onChange={e => handleUpdateField(selectedLead.id, 'status', e.target.value)}
                  className="w-full p-2.5 border rounded-xl text-xs font-bold text-[#8D1B1C] bg-[#FAF6F0] outline-none"
                >
                  {STATUS_PIPELINE.map(st => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>

                {selectedLead.status === 'Lost' && (
                  <div className="mt-2">
                    <label className="text-[10px] font-bold uppercase text-rose-600 block mb-1">Lost Reason</label>
                    <select
                      value={selectedLead.lostReason || ''}
                      onChange={e => handleUpdateField(selectedLead.id, 'lostReason', e.target.value)}
                      className="w-full p-2 border border-rose-200 bg-rose-50/50 rounded-lg text-xs outline-none"
                    >
                      <option value="">Select reason...</option>
                      {LOST_REASONS.map(r => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Lead Field Details */}
              <div className="space-y-3 text-xs bg-[#FAF6F0] p-4 rounded-xl border border-[#E8DDD0] max-h-60 overflow-y-auto">
                {selectedLead.scoringReasons && selectedLead.scoringReasons.length > 0 && (
                  <div>
                    <span className="text-[10px] text-[#C8922A] uppercase font-bold block">Scoring Highlights</span>
                    <ul className="list-disc pl-4 text-gray-700 text-[11px] mt-0.5">
                      {selectedLead.scoringReasons.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedLead.businessName && (
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Business Name</span>
                    <span className="font-bold text-gray-800">{selectedLead.businessName}</span>
                  </div>
                )}

                <div>
                  <span className="text-[10px] text-gray-500 uppercase font-semibold block">Email</span>
                  <span className="font-semibold text-gray-800">{selectedLead.email || 'Not Provided'}</span>
                </div>

                <div>
                  <span className="text-[10px] text-gray-500 uppercase font-semibold block">Location</span>
                  <span className="font-semibold text-gray-800">
                    {[selectedLead.city, selectedLead.state, selectedLead.country].filter(Boolean).join(', ') || 'N/A'}
                  </span>
                </div>

                {selectedLead.timeline && (
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Purchase / Launch Timeline</span>
                    <span className="font-bold text-[#8D1B1C]">{selectedLead.timeline}</span>
                  </div>
                )}

                {/* Specific Category Qualification Fields */}
                {selectedLead.preferredModel && (
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Preferred Partner Model</span>
                    <span className="font-semibold text-gray-800">{selectedLead.preferredModel}</span>
                  </div>
                )}

                {selectedLead.salesTarget && (
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Expected Monthly Target</span>
                    <span className="font-semibold text-emerald-700">{selectedLead.salesTarget}</span>
                  </div>
                )}

                {selectedLead.reachableNetwork && (
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Reachable Network & Weekly Hours</span>
                    <span className="font-semibold text-gray-800">{selectedLead.reachableNetwork} ({selectedLead.timeWeekly || 'Flexible'})</span>
                  </div>
                )}

                {selectedLead.shopType && (
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Shop / Business Type</span>
                    <span className="font-semibold text-gray-800">{selectedLead.shopType} ({selectedLead.yearsOperating || 'New'})</span>
                  </div>
                )}

                {selectedLead.sellsHingNow && (
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Currently Sells Hing?</span>
                    <span className="font-semibold text-gray-800">{selectedLead.sellsHingNow} {selectedLead.currentlySellsBrands ? `(${selectedLead.currentlySellsBrands})` : ''}</span>
                  </div>
                )}

                {selectedLead.expectedFirstOrder && (
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Expected First Order Budget</span>
                    <span className="font-semibold text-[#8D1B1C]">{selectedLead.expectedFirstOrder}</span>
                  </div>
                )}

                {selectedLead.monthlyHingRequirement && (
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Monthly Hing Requirement</span>
                    <span className="font-bold text-gray-800">{selectedLead.monthlyHingRequirement}</span>
                  </div>
                )}

                {selectedLead.activeOutletsCount && (
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Distribution Network & Capital</span>
                    <span className="font-semibold text-gray-800">{selectedLead.activeOutletsCount} • Capital: {selectedLead.initialStockCapacity || 'Negotiable'}</span>
                  </div>
                )}

                {selectedLead.portOfDischarge && (
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Export Destination & Shipment</span>
                    <span className="font-semibold text-gray-800">{selectedLead.portOfDischarge} ({selectedLead.frequency || 'LCL/FCL'})</span>
                  </div>
                )}

                {selectedLead.batchVolume && (
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Private Label Volume & Samples</span>
                    <span className="font-semibold text-gray-800">{selectedLead.batchVolume} • {selectedLead.sampleRequest || 'Standard'}</span>
                  </div>
                )}

                {selectedLead.rawMaterialForm && (
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Raw Hing Grade & Quantity</span>
                    <span className="font-semibold text-gray-800">{selectedLead.rawMaterialForm} ({selectedLead.quantityRange || 'Bulk'})</span>
                  </div>
                )}

                {selectedLead.enquiryProfile && (
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Enquiring As</span>
                    <span className="font-semibold text-gray-800">{selectedLead.enquiryProfile} — {selectedLead.interestArea}</span>
                  </div>
                )}

                {selectedLead.productsRequired && selectedLead.productsRequired.length > 0 && (
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Products Required</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedLead.productsRequired.map((p, idx) => (
                        <span key={idx} className="bg-white border text-[10px] px-2 py-0.5 rounded font-medium text-gray-700">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedLead.requirement && (
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Requirement / Specification</span>
                    <p className="mt-1 text-gray-700 whitespace-pre-wrap">{selectedLead.requirement}</p>
                  </div>
                )}

                <div>
                  <span className="text-[10px] text-gray-500 uppercase font-semibold block">Source & Tracking</span>
                  <span className="text-gray-600 font-mono text-[11px]">{selectedLead.source || 'Website Master QR'}</span>
                </div>
              </div>

              {/* Follow-up Notes & Reminders */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#2D0B0C] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#C8922A]" /> Follow-up Log & Schedule
                  </h4>
                  {selectedLead.nextFollowUpDate && (
                    <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                      Next: {selectedLead.nextFollowUpDate}
                    </span>
                  )}
                </div>

                <div className="max-h-36 overflow-y-auto space-y-2 pr-1">
                  {selectedLead.followUpNotes && selectedLead.followUpNotes.length > 0 ? (
                    selectedLead.followUpNotes.map((note, i) => (
                      <div key={i} className="p-2.5 rounded-lg bg-gray-50 border border-gray-200 text-xs">
                        <p className="text-gray-700">{note.text}</p>
                        <p className="text-[10px] text-gray-400 mt-1">
                          {new Date(note.createdAt).toLocaleString()} • {note.author}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-[11px] text-gray-400 italic">No notes logged yet.</p>
                  )}
                </div>

                <div className="space-y-2 pt-1">
                  <div className="flex gap-2">
                    <input
                      type="date"
                      value={nextFollowUpDate}
                      onChange={e => setNextFollowUpDate(e.target.value)}
                      className="px-2 py-1.5 border rounded-lg text-xs bg-gray-50 outline-none"
                      title="Schedule next follow up"
                    />
                    <input
                      type="text"
                      placeholder="Add follow-up note (e.g. Price list sent)..."
                      value={noteInput}
                      onChange={e => setNoteInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleAddNote(selectedLead.id)}
                      className="flex-1 px-3 py-1.5 border rounded-lg text-xs outline-none focus:border-[#8D1B1C]"
                    />
                  </div>
                  <button
                    onClick={() => handleAddNote(selectedLead.id)}
                    disabled={updating || !noteInput.trim()}
                    className="w-full py-2 bg-[#8D1B1C] text-white rounded-lg text-xs font-bold hover:bg-[#6c1415] disabled:opacity-50"
                  >
                    Save Note & Follow-up Date
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center py-20 text-gray-400">
              <Eye className="w-10 h-10 mb-3 opacity-30" />
              <p className="font-semibold text-sm">Select an enquiry to review details</p>
              <p className="text-xs mt-1">Click on any row in the table to qualify, assign and take action</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
