import React, { useState, useEffect } from 'react';
import { 
  Users, Search, Download, Filter, Eye, Phone, Mail, MapPin, 
  Clock, CheckCircle2, MessageSquare, AlertCircle, RefreshCw,
  Trash2, ExternalLink, Calendar, Building2, Tag, ShieldAlert
} from 'lucide-react';
import { db } from '../../../services/firebase';
import { 
  collection, getDocs, orderBy, query, doc, updateDoc, deleteDoc 
} from 'firebase/firestore';

const CATEGORY_NAMES = {
  ALL: 'All Categories',
  HOME_USE: 'Home Use / Shop',
  HOME_PARTNER: 'Home Partner',
  RETAILER: 'Retailer',
  HORECA: 'HoReCa',
  WHOLESALE: 'Wholesale / Bulk',
  DISTRIBUTOR: 'Distributor / Stockist',
  EXPORT: 'Export',
  PRIVATE_LABEL: 'Private / White Label',
  RAW_HING: 'Raw Hing',
  HELP_ME_CHOOSE: 'Help Me Choose'
};

const STATUS_COLORS = {
  New: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  Contacted: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  'In Progress': 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  Qualified: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
  Closed: 'bg-gray-500/10 text-gray-600 border-gray-500/20',
  Rejected: 'bg-rose-500/10 text-rose-600 border-rose-500/20'
};

export default function AdminLeads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedLead, setSelectedLead] = useState(null);
  const [noteInput, setNoteInput] = useState('');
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
        // Fallback without orderBy index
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

  const handleStatusChange = async (leadId, newStatus) => {
    try {
      setUpdating(true);
      await updateDoc(doc(db, 'leads', leadId), { status: newStatus });
      setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status: newStatus } : l));
      if (selectedLead && selectedLead.id === leadId) {
        setSelectedLead(prev => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      alert('Failed to update status');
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

      await updateDoc(doc(db, 'leads', leadId), { followUpNotes: updatedNotes });
      setLeads(prev => prev.map(l => l.id === leadId ? { ...l, followUpNotes: updatedNotes } : l));
      if (selectedLead && selectedLead.id === leadId) {
        setSelectedLead(prev => ({ ...prev, followUpNotes: updatedNotes }));
      }
      setNoteInput('');
    } catch (err) {
      alert('Failed to save note');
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

  const handleExportCSV = () => {
    if (leads.length === 0) {
      alert('No leads to export');
      return;
    }
    const headers = [
      'Enquiry ID', 'Date', 'Category', 'Customer Name', 'Phone', 
      'Email', 'City', 'State', 'Country', 'Business Name', 'Status', 'Details'
    ];
    const rows = filteredLeads.map(l => [
      l.enquiryId || l.id,
      l.submittedAtFormatted || '',
      l.categoryTitle || l.category || '',
      `"${(l.name || '').replace(/"/g, '""')}"`,
      `"${(l.phone || '').replace(/"/g, '""')}"`,
      `"${(l.email || '').replace(/"/g, '""')}"`,
      `"${(l.city || '').replace(/"/g, '""')}"`,
      `"${(l.state || '').replace(/"/g, '""')}"`,
      `"${(l.country || '').replace(/"/g, '""')}"`,
      `"${(l.businessName || '').replace(/"/g, '""')}"`,
      l.status || 'New',
      `"${JSON.stringify(l).replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `prabhukul_enquiries_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredLeads = leads.filter(l => {
    const matchCategory = categoryFilter === 'ALL' || l.category === categoryFilter;
    const matchStatus = statusFilter === 'ALL' || (l.status || 'New') === statusFilter;
    const searchLow = searchTerm.toLowerCase();
    const matchSearch = !searchTerm || (
      (l.name && l.name.toLowerCase().includes(searchLow)) ||
      (l.phone && l.phone.toLowerCase().includes(searchLow)) ||
      (l.city && l.city.toLowerCase().includes(searchLow)) ||
      (l.businessName && l.businessName.toLowerCase().includes(searchLow)) ||
      (l.enquiryId && l.enquiryId.toLowerCase().includes(searchLow))
    );
    return matchCategory && matchStatus && matchSearch;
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
            <h1 className="text-2xl font-bold font-serif text-[#2D0B0C]">Enquiry Management (CRM)</h1>
            <p className="text-xs text-gray-500">Structured B2B, Retail & Partner Leads captured from Master QR & Website</p>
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
            <Download className="w-4 h-4" /> Export CSV / Excel
          </button>
        </div>
      </div>

      {/* Stats Counter Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#E8DDD0] shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Total Enquiries</p>
          <p className="text-2xl font-bold text-[#2D0B0C] mt-1">{leads.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E8DDD0] shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">New Leads</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            {leads.filter(l => !l.status || l.status === 'New').length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E8DDD0] shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">In Contact</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">
            {leads.filter(l => ['Contacted', 'In Progress'].includes(l.status)).length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E8DDD0] shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-purple-600">Qualified / Closed</p>
          <p className="text-2xl font-bold text-purple-600 mt-1">
            {leads.filter(l => ['Qualified', 'Closed'].includes(l.status)).length}
          </p>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-[#E8DDD0] shadow-sm flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Search by Name, Phone, City, ID or Business..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-xs focus:border-[#8D1B1C] outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-gray-500 font-semibold">
            <Filter className="w-3.5 h-3.5" /> Filters:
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
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 bg-gray-50 focus:border-[#8D1B1C] outline-none"
          >
            <option value="ALL">All Status</option>
            {Object.keys(STATUS_COLORS).map(st => (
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
                  <th className="px-5 py-3.5">ID / Date</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Contact</th>
                  <th className="px-5 py-3.5">Location</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="text-center py-12 text-gray-400">Loading leads...</td>
                  </tr>
                ) : filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-12 text-gray-400">No matching leads found</td>
                  </tr>
                ) : (
                  filteredLeads.map(lead => {
                    const isSelected = selectedLead?.id === lead.id;
                    const statusClass = STATUS_COLORS[lead.status || 'New'] || STATUS_COLORS.New;

                    return (
                      <tr 
                        key={lead.id}
                        onClick={() => setSelectedLead(lead)}
                        className={`hover:bg-gray-50/80 cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#8D1B1C]/5' : ''
                        }`}
                      >
                        <td className="px-5 py-3.5">
                          <p className="font-mono font-bold text-[#8D1B1C]">{lead.enquiryId || lead.id.substring(0, 8)}</p>
                          <p className="text-[10px] text-gray-400 mt-0.5">{lead.submittedAtFormatted || 'Recent'}</p>
                        </td>

                        <td className="px-5 py-3.5">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#FAF6F0] text-[#2D0B0C] border border-[#E8DDD0]">
                            {lead.categoryTitle || lead.category || 'General'}
                          </span>
                        </td>

                        <td className="px-5 py-3.5">
                          <p className="font-bold text-gray-800">{lead.name || 'Anonymous'}</p>
                          <p className="text-[11px] text-gray-500 font-mono mt-0.5">{lead.phone || '-'}</p>
                          {lead.businessName && (
                            <p className="text-[10px] text-[#C8922A] font-semibold">{lead.businessName}</p>
                          )}
                        </td>

                        <td className="px-5 py-3.5">
                          <p className="text-gray-700">{lead.city || '-'}</p>
                          <p className="text-[10px] text-gray-400">{lead.state || lead.country || ''}</p>
                        </td>

                        <td className="px-5 py-3.5" onClick={e => e.stopPropagation()}>
                          <select
                            value={lead.status || 'New'}
                            onChange={e => handleStatusChange(lead.id, e.target.value)}
                            className={`text-[10px] font-bold px-2 py-1 rounded-full border focus:outline-none ${statusClass}`}
                          >
                            {Object.keys(STATUS_COLORS).map(st => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                        </td>

                        <td className="px-5 py-3.5 text-right" onClick={e => e.stopPropagation()}>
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

        {/* Selected Lead Details Drawer / Panel (Right 1 col) */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#E8DDD0] p-6 flex flex-col justify-between">
          {selectedLead ? (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between pb-4 border-b border-gray-100">
                <div>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#8D1B1C]/10 text-[#8D1B1C] uppercase font-mono">
                    {selectedLead.enquiryId || selectedLead.id}
                  </span>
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

              {/* Direct Quick Contact */}
              <div className="grid grid-cols-2 gap-2">
                {selectedLead.phone && (
                  <a
                    href={`https://wa.me/${selectedLead.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Namaste ${selectedLead.name}, thank you for contacting Prabhukul regarding ${selectedLead.categoryTitle || 'our products'}.`)}`}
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
                    <Phone className="w-3.5 h-3.5" /> Call
                  </a>
                )}
              </div>

              {/* Lead Field Details */}
              <div className="space-y-3 text-xs bg-[#FAF6F0] p-4 rounded-xl border border-[#E8DDD0]">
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
                {selectedLead.quantity && (
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase font-semibold block">Approx Quantity</span>
                    <span className="font-bold text-[#8D1B1C]">{selectedLead.quantity}</span>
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
                  <span className="text-gray-600 font-mono text-[11px]">{selectedLead.source || 'Website QR'}</span>
                </div>
              </div>

              {/* Follow-up Notes */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#2D0B0C] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#C8922A]" /> Follow-up Log & Notes
                </h4>

                <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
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
                    <p className="text-[11px] text-gray-400 italic">No follow-up notes added yet.</p>
                  )}
                </div>

                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Add a note (e.g. Called, sample requested)..."
                    value={noteInput}
                    onChange={e => setNoteInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAddNote(selectedLead.id)}
                    className="flex-1 px-3 py-2 border rounded-lg text-xs outline-none focus:border-[#8D1B1C]"
                  />
                  <button
                    onClick={() => handleAddNote(selectedLead.id)}
                    disabled={updating || !noteInput.trim()}
                    className="px-3 py-2 bg-[#8D1B1C] text-white rounded-lg text-xs font-bold hover:bg-[#6c1415] disabled:opacity-50"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center py-20 text-gray-400">
              <Eye className="w-10 h-10 mb-3 opacity-30" />
              <p className="font-semibold text-sm">Select an enquiry to review details</p>
              <p className="text-xs mt-1">Click on any row in the table to view full info & notes</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
