import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Trash2, Bot, User, Loader2 } from 'lucide-react';

const examplePrompts = [
  'Write a product description for Hing',
  'Generate FAQ answers',
  'Write a blog intro about benefits of asafoetida',
  'Suggest SEO keywords',
  'Write WhatsApp marketing message'
];

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Namaste! I am your Prabhukul AI Assistant. I can help you write product descriptions, generate blog posts, craft marketing messages, and more. How can I assist you today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const generateResponse = (text) => {
    const lower = text.toLowerCase();
    if (lower.includes('hing') || lower.includes('product description')) {
      return "Here is a product description for your Hing:\n\n**Prabhukul Super Compound Hing**\nExperience the authentic aroma and robust flavor of traditional Hathras Hing. Our Super Compound Asafoetida is crafted using generations-old techniques to ensure maximum purity and digestive benefits. Perfect for tempering (tadka) in dals, curries, and vegetable preparations. A tiny pinch is all you need to transform your daily meals into a gourmet experience.\n\n* 100% Authentic Aroma\n* Supports Digestion\n* No Added Preservatives";
    }
    if (lower.includes('blog') || lower.includes('asafoetida')) {
      return "**Blog Intro: The Golden Spice of Hathras**\n\nFor centuries, Asafoetida (Hing) has been the secret ingredient in Indian kitchens, replacing onion and garlic while providing an unmatched umami flavor. But beyond its culinary magic, this pungent resin holds remarkable Ayurvedic benefits. Let's dive into why adding a pinch of Prabhukul's authentic Hathras Hing to your daily diet can revolutionize your digestive health.";
    }
    if (lower.includes('faq')) {
      return "Here are some generated FAQ answers:\n\n**Q: How long does Prabhukul Hing last?**\nA: When stored in an airtight container in a cool, dry place, our hing retains its aroma and flavor for up to 24 months.\n\n**Q: Is it safe for daily consumption?**\nA: Absolutely! A small pinch daily is highly recommended in Ayurveda for maintaining good digestive health.";
    }
    if (lower.includes('whatsapp') || lower.includes('marketing')) {
      return "📱 **WhatsApp Marketing Message:**\n\nNamaste! 🙏\nElevate your everyday cooking with the authentic aroma of Hathras! ✨\n\nTry *Prabhukul's Super Compound Hing* today and experience the difference in your tadka! \n\n✅ 100% Pure Aroma\n✅ Great for Digestion\n✅ Legacy of 1985\n\n🛒 Order now and get FREE delivery on orders above ₹499!\nTap here to buy: [Link]";
    }
    if (lower.includes('seo') || lower.includes('keyword')) {
      return "**Suggested SEO Keywords for Prabhukul:**\n\n1. Best hing in India\n2. Authentic Hathras hing\n3. Pure asafoetida online\n4. Buy compounded hing\n5. Ayurvedic digestive spices\n6. Traditional Indian spices\n7. Premium quality hing powder\n8. Prabhukul spices";
    }
    
    return "I can certainly help you with that! Could you provide a bit more detail about what you'd like me to generate for your Prabhukul store?";
  };

  const handleSend = (e) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');
    setLoading(true);

    setTimeout(() => {
      const aiResponse = generateResponse(userMsg);
      setMessages(prev => [...prev, { role: 'assistant', content: aiResponse }]);
      setLoading(false);
    }, 1000);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([{ role: 'assistant', content: 'Chat cleared. How can I help you with your content today?' }]);
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-100px)] max-h-[850px] flex flex-col bg-white rounded-2xl shadow-sm border border-[#F0E8DF] overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#2D0B0C] to-[#8D1B1C] p-5 shrink-0 flex justify-between items-center relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-10">
          <Sparkles className="w-32 h-32 text-white transform translate-x-8 -translate-y-8" />
        </div>
        <div className="relative z-10 flex items-center gap-3 text-white">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
            <Sparkles className="w-5 h-5 text-[#E6B747]" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-wide">AI Writing Assistant</h1>
            <p className="text-white/70 text-xs">Generate content for your Prabhukul store instantly</p>
          </div>
        </div>
        <button 
          onClick={clearChat}
          className="relative z-10 p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors tooltip-trigger"
          title="Clear Chat"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>

      {/* Example Prompts */}
      <div className="bg-[#FAF6F0] p-4 border-b border-[#F0E8DF] overflow-x-auto shrink-0 flex items-center gap-2 no-scrollbar">
        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mr-2 shrink-0">Try asking:</span>
        {examplePrompts.map((prompt, i) => (
          <button
            key={i}
            onClick={() => { setInput(prompt); }}
            className="shrink-0 bg-white border border-[#E8DDD0] hover:border-[#E6B747] text-[#2D0B0C] px-3 py-1.5 rounded-full text-xs transition-colors shadow-sm"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 bg-gray-50/50">
        <div className="space-y-6">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-4 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 shadow-sm ${msg.role === 'user' ? 'bg-[#8D1B1C] text-[#E6B747]' : 'bg-white border border-[#E8DDD0] text-[#8D1B1C]'}`}>
                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              <div className={`p-4 rounded-2xl whitespace-pre-wrap text-sm leading-relaxed shadow-sm ${msg.role === 'user' ? 'bg-[#8D1B1C] text-white rounded-tr-none' : 'bg-white border border-[#E8DDD0] text-gray-800 rounded-tl-none'}`}>
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-4 max-w-[85%]">
               <div className="w-8 h-8 rounded-full bg-white border border-[#E8DDD0] text-[#8D1B1C] flex items-center justify-center shrink-0 mt-1 shadow-sm">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-4 rounded-2xl bg-white border border-[#E8DDD0] text-gray-800 rounded-tl-none shadow-sm flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#8D1B1C]" />
                <span className="text-sm text-gray-500">Prabhukul AI is thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-[#F0E8DF] shrink-0">
        <form onSubmit={handleSend} className="relative flex items-end gap-2 bg-[#FAF6F0] rounded-2xl border border-[#E8DDD0] focus-within:border-[#E6B747] focus-within:ring-1 focus-within:ring-[#E6B747] transition-all p-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask AI to write something..."
            className="w-full bg-transparent border-none outline-none resize-none max-h-32 min-h-[44px] py-3 px-3 text-sm text-gray-800 placeholder-gray-400"
            rows={1}
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="p-3 bg-[#8D1B1C] text-white rounded-xl hover:bg-[#6c1415] disabled:opacity-50 disabled:hover:bg-[#8D1B1C] transition-colors mb-1 shadow-sm shadow-[#8D1B1C]/30 shrink-0"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
        <p className="text-center text-[10px] text-gray-400 mt-3">
          AI generated content may be inaccurate. Always review before publishing on the storefront.
        </p>
      </div>
    </div>
  );
}
