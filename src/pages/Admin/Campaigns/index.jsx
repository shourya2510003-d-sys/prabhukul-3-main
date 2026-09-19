import React, { useState, useEffect } from 'react';
import { Plus, X, Edit, Trash2, Pause, Play, Search, Filter, Megaphone } from 'lucide-react';

const sampleCampaigns = [
  { id: 1, name: 'Diwali Hing Offer', type: 'Email', status: 'Active', start: '2026-10-01', end: '2026-10-25', budget: 5000, reach: 2400 },
  { id: 2, name: 'New Year Spice Bundle', type: 'Social Media', status: 'Paused', start: '2026-12-15', end: '2026-12-31', budget: 12000, reach: 5000 },
  { id: 3, name: 'Bulk Buyer Discount', type: 'WhatsApp', status: 'Active', start: '2026-09-01', end: '2026-11-30', budget: 8000, reach: 1000 }
];

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [filter, setFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', type: 'Email', status: 'Active', start: '', end: '', budget: '' });

  useEffect(() => {
    const saved = localStorage.getItem('pk_campaigns');
    if (saved) {
      setCampaigns(JSON.parse(saved));
    } else {
      setCampaigns(sampleCampaigns);
      localStorage.setItem('pk_campaigns', JSON.stringify(sampleCampaigns));
    }
  }, []);

  const saveCampaigns = (data) => {
    setCampaigns(data);
    localStorage.setItem('pk_campaigns', JSON.stringify(data));
  };

  const handleDelete = (id) => {
    if (confirm('Delete this campaign?')) {
      saveCampaigns(campaigns.filter(c => c.id !== id));
    }
  };

  const handleToggleStatus = (id) => {
    saveCampaigns(campaigns.map(c => {
      if (c.id === id) {
        return { ...c, status: c.status === 'Active' ? 'Paused' : 'Active' };
      }
      return c;
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newCamp = { ...formData, id: Date.now(), reach: Math.floor(Math.random() * 5000) + 500 };
    saveCampaigns([...campaigns, newCamp]);
    setModalOpen(false);
    setFormData({ name: '', type: 'Email', status: 'Active', start: '', end: '', budget: '' });
  };

  const filtered = campaigns.filter(c => filter === 'All' || c.status === filter);
  
  const stats = {
    total: campaigns.length,
    active: campaigns.filter(c => c.status === 'Active').length,
    budget: campaigns.reduce((acc, c) => acc + Number(c.budget || 0), 0),
    reach: campaigns.reduce((acc, c) => acc + Number(c.reach || 0), 0)
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-10">
      
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-[#F0E8DF]">
          <p className="text-xs font-semibold text-gray-500 uppercase">Total Campaigns</p>
          <p className="text-2xl font-bold text-[#2D0B0C] mt-1">{stats.total}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-[#F0E8DF]">
          <p className="text-xs font-semibold text-gray-500 uppercase">Active Now</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{stats.active}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-[#F0E8DF]">
          <p className="text-xs font-semibold text-gray-500 uppercase">Total Budget</p>
          <p className="text-2xl font-bold text-[#8D1B1C] mt-1">₹{stats.budget.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-[#F0E8DF]">
          <p className="text-xs font-semibold text-gray-500 uppercase">Est. Reach</p>
          <p className="text-2xl font-bold text-[#E6B747] mt-1">{stats.reach.toLocaleString('en-IN')}</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-2xl shadow-sm border border-[#F0E8DF] overflow-hidden">
        <div className="p-6 border-b border-[#F0E8DF] flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#8D1B1C]/10 flex items-center justify-center">
              <Megaphone className="w-5 h-5 text-[#8D1B1C]" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#2D0B0C]">Marketing Campaigns</h2>
              <p className="text-xs text-gray-500">Manage promotions and marketing efforts</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-gray-100 rounded-lg p-1">
              {['All', 'Active', 'Paused', 'Completed'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${filter === f ? 'bg-white text-[#8D1B1C] shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
                >
                  {f}
                </button>
              ))}
            </div>
            <button
              onClick={() => setModalOpen(true)}
              className="flex items-center gap-2 bg-[#8D1B1C] hover:bg-[#6c1415] text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" /> New Campaign
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF6F0] text-gray-600 text-xs uppercase font-semibold">
              <tr>
                <th className="px-6 py-4">Campaign Name</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Duration</th>
                <th className="px-6 py-4">Budget</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E8DF]">
              {filtered.map(c => (
                <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-bold text-[#2D0B0C]">{c.name}</td>
                  <td className="px-6 py-4 text-gray-600">{c.type}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full ${c.status === 'Active' ? 'bg-green-100 text-green-700' : c.status === 'Paused' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-700'}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-xs">{c.start} to {c.end}</td>
                  <td className="px-6 py-4 font-semibold text-[#8D1B1C]">₹{Number(c.budget).toLocaleString('en-IN')}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => handleToggleStatus(c.id)} className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded" title="Toggle Status">
                        {c.status === 'Active' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </button>
                      <button onClick={() => handleDelete(c.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan="6" className="p-8 text-center text-gray-500">No campaigns found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-4 border-b border-[#F0E8DF] bg-[#FAF6F0]">
              <h3 className="font-bold text-[#2D0B0C]">Create Campaign</h3>
              <button onClick={() => setModalOpen(false)} className="text-gray-500 hover:text-red-500"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Campaign Name</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border border-[#E8DDD0] rounded-lg text-sm outline-none focus:border-[#E6B747]" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Type</label>
                <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full px-3 py-2 border border-[#E8DDD0] rounded-lg text-sm outline-none focus:border-[#E6B747]">
                  <option>Email</option><option>WhatsApp</option><option>Social Media</option><option>AdWords</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Start Date</label>
                  <input required type="date" value={formData.start} onChange={e => setFormData({...formData, start: e.target.value})} className="w-full px-3 py-2 border border-[#E8DDD0] rounded-lg text-sm outline-none focus:border-[#E6B747]" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">End Date</label>
                  <input required type="date" value={formData.end} onChange={e => setFormData({...formData, end: e.target.value})} className="w-full px-3 py-2 border border-[#E8DDD0] rounded-lg text-sm outline-none focus:border-[#E6B747]" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Budget (₹)</label>
                <input required type="number" value={formData.budget} onChange={e => setFormData({...formData, budget: e.target.value})} className="w-full px-3 py-2 border border-[#E8DDD0] rounded-lg text-sm outline-none focus:border-[#E6B747]" />
              </div>
              <div className="pt-2">
                <button type="submit" className="w-full bg-[#8D1B1C] hover:bg-[#6c1415] text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors">
                  Save Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
