import React, { useState } from 'react';
import { Mail, Search, Trash2, Reply, Plus, X, Send, Check, Circle } from 'lucide-react';

const sampleMessages = [
  { id: 1, sender: 'Rahul Sharma', email: 'rahul.s@example.com', phone: '+91 9876543210', subject: 'Bulk Enquiry for Super Compound Hing', preview: 'We are looking to order 50kg of Super Compound...', body: 'Hello Prabhukul team,\n\nWe are a restaurant chain based in Delhi and are very interested in your Super Compound Hing. We are looking to order 50kg per month. Can you provide wholesale pricing?\n\nThanks,\nRahul', time: '10:30 AM', unread: true },
  { id: 2, sender: 'Priya Gupta', email: 'priya99@example.com', phone: '+91 9123456789', subject: 'Shipping query', preview: 'Do you deliver to Bangalore?', body: 'Hi, I want to order some spices for my home. Do you deliver to Bangalore? How long does shipping usually take?\n\nRegards,\nPriya', time: 'Yesterday', unread: true },
  { id: 3, sender: 'Amit Verma', email: 'amit.v@market.in', phone: '+91 8765432109', subject: 'Distributorship in Mumbai', preview: 'Interested in becoming a distributor.', body: 'Dear Sir/Madam,\n\nI run a FMCG distribution network in Mumbai. Prabhukul has a great reputation. I would like to discuss a potential distributorship agreement. Please call me back.', time: 'Yesterday', unread: false },
  { id: 4, sender: 'Sneha Rao', email: 'sneharao@test.com', phone: '+91 9988776655', subject: 'Quality of Tea Diamond', preview: 'Just tried the Tea Diamond blend, it is amazing!', body: 'I recently bought the Tea Diamond blend and it is absolutely amazing! The aroma is perfect. Just wanted to share my appreciation.', time: 'Sep 15', unread: false },
  { id: 5, sender: 'Ravi Kumar', email: 'ravi@wholesalers.com', phone: '+91 7766554433', subject: 'Product catalog request', preview: 'Can you share your latest B2B catalog?', body: 'Please email me your latest B2B catalog with pricing for 100g, 200g, and 500g hing packs.', time: 'Sep 14', unread: false },
  { id: 6, sender: 'Anjali Desai', email: 'anjali.d@foodblog.in', phone: '+91 8899001122', subject: 'Collaboration inquiry', preview: 'I run a food blog and would love to review your hing.', body: 'Hi Team,\n\nI am a food blogger with 50k followers. I love your traditional approach and would love to review your products on my page. Let me know if you do influencer collaborations.', time: 'Sep 12', unread: false },
  { id: 7, sender: 'Vikram Singh', email: 'vsingh@hotel.com', phone: '+91 9012345678', subject: 'Order #1042 missing item', preview: 'My recent order was missing the digestive powder.', body: 'Hello, my order #1042 arrived today but the digestive powder is missing from the box. Please look into this.', time: 'Sep 10', unread: false },
  { id: 8, sender: 'Meera Patel', email: 'meera.p@example.com', phone: '+91 9111222333', subject: 'Shelf life of Hing', preview: 'How long does the compound hing last?', body: 'Can you please tell me the exact shelf life of your Super Compound Hing once opened?', time: 'Sep 09', unread: false },
  { id: 9, sender: 'Karan Malhotra', email: 'karan@spicetraders.com', phone: '+91 8222333444', subject: 'Export to UAE', preview: 'Do you have export licenses for the UAE?', body: 'We are spice importers in Dubai. Do you have the necessary certifications to export your Hing to the UAE?', time: 'Sep 08', unread: false },
  { id: 10, sender: 'Neha Jain', email: 'neha.j@home.in', phone: '+91 7333444555', subject: 'Return policy', preview: 'What is your return policy for damaged goods?', body: 'If the container is damaged during delivery, what is your return and refund policy?', time: 'Sep 05', unread: false }
];

export default function Inbox() {
  const [messages, setMessages] = useState(sampleMessages);
  const [selectedId, setSelectedId] = useState(messages[0].id);
  const [filter, setFilter] = useState('All');
  const [composeOpen, setComposeOpen] = useState(false);
  const [replyText, setReplyText] = useState('');

  const filteredMessages = messages.filter(m => {
    if (filter === 'Unread') return m.unread;
    if (filter === 'Read') return !m.unread;
    return true;
  });

  const selectedMessage = messages.find(m => m.id === selectedId) || null;

  const markAsRead = (id) => {
    setMessages(msgs => msgs.map(m => m.id === id ? { ...m, unread: false } : m));
  };

  const deleteMessage = (id) => {
    setMessages(msgs => msgs.filter(m => m.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const handleReply = () => {
    if (!replyText.trim()) return;
    alert('Reply sent successfully!');
    setReplyText('');
    markAsRead(selectedId);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] max-h-[800px] bg-white rounded-2xl shadow-sm border border-[#F0E8DF] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[#F0E8DF] bg-gradient-to-r from-[#FAF6F0] to-white shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#8D1B1C]/10 flex items-center justify-center">
            <Mail className="w-5 h-5 text-[#8D1B1C]" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#2D0B0C]">Inbox</h1>
            <p className="text-xs text-gray-500">Manage customer enquiries and messages</p>
          </div>
        </div>
        <button
          onClick={() => setComposeOpen(true)}
          className="flex items-center gap-2 bg-[#8D1B1C] hover:bg-[#6c1415] text-white px-4 py-2 rounded-xl transition-colors text-sm font-semibold shadow-sm shadow-[#8D1B1C]/20"
        >
          <Plus className="w-4 h-4" /> Compose
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel - Message List */}
        <div className="w-1/3 min-w-[300px] border-r border-[#F0E8DF] flex flex-col bg-white">
          <div className="p-4 border-b border-[#F0E8DF]">
            <div className="relative mb-4">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search messages..." 
                className="w-full pl-9 pr-4 py-2 bg-[#FAF6F0] border-transparent focus:border-[#E6B747] focus:ring-1 focus:ring-[#E6B747] rounded-xl text-sm transition-all outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              {['All', 'Unread', 'Read'].map(f => (
                <button 
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors ${filter === f ? 'bg-[#8D1B1C] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {filteredMessages.length === 0 ? (
              <div className="p-6 text-center text-gray-400 text-sm">No messages found.</div>
            ) : (
              filteredMessages.map(msg => (
                <div 
                  key={msg.id}
                  onClick={() => { setSelectedId(msg.id); markAsRead(msg.id); }}
                  className={`p-4 border-b border-[#F0E8DF] cursor-pointer hover:bg-[#FAF6F0] transition-colors ${selectedId === msg.id ? 'bg-[#FAF6F0] border-l-4 border-l-[#8D1B1C]' : 'border-l-4 border-l-transparent'}`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className={`text-sm ${msg.unread ? 'font-bold text-[#2D0B0C]' : 'font-semibold text-gray-700'}`}>{msg.sender}</span>
                    <span className="text-xs text-gray-500">{msg.time}</span>
                  </div>
                  <p className={`text-xs mb-1 ${msg.unread ? 'font-semibold text-gray-800' : 'text-gray-600'}`}>{msg.subject}</p>
                  <p className="text-xs text-gray-500 truncate">{msg.preview}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Panel - Message Details */}
        <div className="flex-1 flex flex-col bg-[#FAF6F0]/30">
          {selectedMessage ? (
            <>
              <div className="p-6 border-b border-[#F0E8DF] flex justify-between items-start bg-white">
                <div>
                  <h2 className="text-xl font-bold text-[#2D0B0C] mb-4">{selectedMessage.subject}</h2>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#E6B747] to-[#8D1B1C] flex items-center justify-center text-white font-bold">
                      {selectedMessage.sender.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#2D0B0C]">{selectedMessage.sender}</p>
                      <p className="text-xs text-gray-500">{selectedMessage.email} • {selectedMessage.phone}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => markAsRead(selectedMessage.id)} className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors tooltip-trigger" title="Mark as Read">
                    <Check className="w-5 h-5" />
                  </button>
                  <button onClick={() => deleteMessage(selectedMessage.id)} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors tooltip-trigger" title="Delete">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                {selectedMessage.body}
              </div>

              <div className="p-6 bg-white border-t border-[#F0E8DF]">
                <div className="border border-[#E8DDD0] rounded-xl overflow-hidden focus-within:border-[#E6B747] transition-colors">
                  <textarea 
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={`Reply to ${selectedMessage.sender}...`}
                    className="w-full p-4 h-32 resize-none outline-none text-sm bg-transparent"
                  />
                  <div className="bg-[#FAF6F0] px-4 py-3 flex justify-between items-center border-t border-[#E8DDD0]">
                    <span className="text-xs text-gray-500">Formatting not supported in simple mode</span>
                    <button 
                      onClick={handleReply}
                      disabled={!replyText.trim()}
                      className="flex items-center gap-2 bg-[#8D1B1C] hover:bg-[#6c1415] disabled:opacity-50 disabled:hover:bg-[#8D1B1C] text-white px-5 py-2 rounded-lg text-sm font-semibold transition-colors"
                    >
                      <Send className="w-4 h-4" /> Send Reply
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
              <Mail className="w-16 h-16 mb-4 opacity-20" />
              <p>Select a message to read</p>
            </div>
          )}
        </div>
      </div>

      {/* Compose Modal */}
      {composeOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-4 border-b border-[#F0E8DF] bg-[#FAF6F0]">
              <h3 className="font-bold text-[#2D0B0C]">New Message</h3>
              <button onClick={() => setComposeOpen(false)} className="text-gray-500 hover:text-red-500"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">To</label>
                <input type="email" placeholder="customer@example.com" className="w-full px-4 py-2 border border-[#E8DDD0] rounded-lg text-sm outline-none focus:border-[#E6B747]" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Subject</label>
                <input type="text" placeholder="Regarding your inquiry" className="w-full px-4 py-2 border border-[#E8DDD0] rounded-lg text-sm outline-none focus:border-[#E6B747]" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Message</label>
                <textarea placeholder="Type your message here..." className="w-full px-4 py-3 border border-[#E8DDD0] rounded-lg text-sm outline-none focus:border-[#E6B747] h-40 resize-none"></textarea>
              </div>
              <button onClick={() => { alert('Message sent!'); setComposeOpen(false); }} className="w-full flex items-center justify-center gap-2 bg-[#8D1B1C] hover:bg-[#6c1415] text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors">
                <Send className="w-4 h-4" /> Send Message
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
