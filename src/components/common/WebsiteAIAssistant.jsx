import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Sparkles, ShoppingBag, ExternalLink, RefreshCw, MessageSquare, Globe } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { getProducts } from '../../services/db';
import { getProductUrl } from '../../utils/slugify';
import { addToCart } from '../../services/cart';
import aiAvatarImg from '../../assets/images/ai-guide-avatar.png';
import logoImg from '../../assets/images/logo-transparent.png';

export default function WebsiteAIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState('hi'); // 'hi' or 'en'
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [products, setProducts] = useState([]);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  // Reset or initialize welcome message when language changes or first load
  useEffect(() => {
    if (language === 'hi') {
      setMessages([
        {
          id: 1,
          sender: 'bot',
          text: 'नमस्ते! 🙏 मैं प्रभुकुल की AI सलाहकार हूँ। आप हाथरस की शुद्ध हींग, पाचक चूर्ण, स्पेशल कॉम्बो या वेबसाइट के बारे में कुछ भी पूछ सकते हैं!',
          suggestions: [
            'शुद्ध हींग कौन सी है?',
            'हजमे और पेट के लिए क्या है?',
            'ऑर्डर और डिलीवरी कैसे होगी?',
            'प्रभुकुल के बारे में बताएं'
          ]
        }
      ]);
    } else {
      setMessages([
        {
          id: 1,
          sender: 'bot',
          text: 'Hello! 🙏 Welcome to Prabhukul AI Guide. Ask me anything about Hathras Pure Hing (Asafoetida), Ayurvedic Digestives, Special Combos, or how to order!',
          suggestions: [
            'Which is the purest Hing?',
            'Best for digestion & stomach?',
            'Shipping & Delivery info',
            'About Prabhukul heritage'
          ]
        }
      ]);
    }
  }, [language]);

  useEffect(() => {
    setProducts(getProducts().filter(p => p.visible !== false));
  }, []);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Intelligent Response Generation Engine with Bilingual Support (Hindi + English)
  const generateReply = (query, currentLang) => {
    const q = query.toLowerCase().trim();
    // Auto-detect if user typed english or hindi, or fallback to currentLang
    const isEn = currentLang === 'en' || /^[a-zA-Z0-9\s.,?!'"@#-]+$/.test(q);

    // 1. Hing pure / Hathras hing inquiries
    if (q.includes('हींग') || q.includes('hing') || q.includes('asafoetida') || q.includes('shudh') || q.includes('pure') || q.includes('compounded')) {
      const hingProducts = products.filter(p => p.category === 'Hing' || p.category === 'Hing Dana');
      const topPicks = hingProducts.slice(0, 3);
      if (isEn) {
        return {
          text: 'Prabhukul® manufactures 100% authentic and traditionally compounded Hathras Hing (Asafoetida). Known for its robust aroma and digestive purity, a single pinch elevates any recipe:',
          products: topPicks,
          link: '/shop?category=Hing',
          linkText: 'Explore All Hing Products'
        };
      }
      return {
        text: 'प्रभुकुल®️ हाथरस (उ.प्र.) की 100% शुद्ध और पारंपरिक हींग तैयार करता है। हमारी हींग में तेज व प्राकृतिक खुशबू (bold aroma) होती है जो एक चुटकी में ही पूरे खाने का स्वाद बढ़ा देती है:',
        products: topPicks,
        link: '/shop?category=Hing',
        linkText: 'सभी हींग उत्पाद देखें'
      };
    }

    // 2. Digestive / Stomach / Gas / Acidity / Pachan
    if (q.includes('पाचक') || q.includes('digest') || q.includes('pet') || q.includes('gas') || q.includes('acidity') || q.includes('churan') || q.includes('goli') || q.includes('mouth') || q.includes('harad') || q.includes('stomach') || q.includes('bloat')) {
      const digestiveProducts = products.filter(p => p.category === 'Digestive');
      const topDigestives = digestiveProducts.slice(0, 3);
      if (isEn) {
        return {
          text: 'For quick relief from acidity, gas, and heavy meals, Prabhukul offers classical Ayurvedic digestive churan and pachak tablets including Shodhit Harad, Hing Goli, and Shahi Mukhwas:',
          products: topDigestives,
          link: '/shop?category=Digestive',
          linkText: 'Explore Digestive Range'
        };
      }
      return {
        text: 'पाचन और हाजमे के लिए प्रभुकुल के पाचक बेहद लोकप्रिय हैं। इनमें शोधित हरड़, हींग गोली, स्पेशल पत्थर हजम चूर्ण और शाही मुखवास शामिल हैं, जो पेट को हल्का और स्वस्थ रखते हैं:',
        products: topDigestives,
        link: '/shop?category=Digestive',
        linkText: 'सभी पाचक उत्पाद देखें'
      };
    }

    // 3. Order / Delivery / Payment / Shipping
    if (q.includes('order') || q.includes('ऑर्डर') || q.includes('delivery') || q.includes('डिलीवरी') || q.includes('shipping') || q.includes('payment') || q.includes('cod') || q.includes('online') || q.includes('buy') || q.includes('track')) {
      if (isEn) {
        return {
          text: 'Ordering on Prabhukul is quick and secure!\n• FREE shipping across India on orders ₹500 and above.\n• 100% secure checkout via Razorpay (UPI, GPay, PhonePe, Cards, NetBanking).\n• Dispatched promptly and delivered right to your doorstep within 3-5 business days.',
          link: '/shop',
          linkText: 'Start Shopping Now'
        };
      }
      return {
        text: 'प्रभुकुल वेबसाइट पर ऑर्डर करना बहुत आसान है!\n• ₹500 या उससे अधिक के ऑर्डर पर पूरे भारत में फ्री डिलीवरी है।\n• चेकआउट पर आप Razorpay (UPI, GPay, PhonePe, Paytm, Cards, NetBanking) से 100% सुरक्षित भुगतान कर सकते हैं।\n• 3-5 कार्यदिवसों में आपके घर तक डिलीवरी हो जाती है।',
        link: '/shop',
        linkText: 'शॉपिंग शुरू करें'
      };
    }

    // 4. About Prabhukul / Hathras Heritage / Quality
    if (q.includes('about') || q.includes('history') || q.includes('prabhukul') || q.includes('प्रभुकुल') || q.includes('company') || q.includes('hathras') || q.includes('कहा') || q.includes('story') || q.includes('who are you')) {
      if (isEn) {
        return {
          text: 'Prabhukul® was founded in 1985 in Hathras (Uttar Pradesh) — celebrated as India’s historic hing capital. For over 35+ years, we have preserved authentic compounding recipes to bring uncompromised purity to millions of Indian kitchens.',
          link: '/about',
          linkText: 'Read Prabhukul Story'
        };
      }
      return {
        text: 'प्रभुकुल®️ की स्थापना 1985 में हाथरस (उत्तर प्रदेश) में हुई थी — जिसे भारत में हींग का ऐतिहासिक केंद्र माना जाता है। 35+ वर्षों से हम बिना मिलावट के पारंपरिक व उच्चतम गुणवत्ता वाली हींग और पाचक उत्पाद उपलब्ध करा रहे हैं।',
        link: '/about',
        linkText: 'प्रभुकुल स्टोरी पढ़ें'
      };
    }

    // 5. Tea
    if (q.includes('tea') || q.includes('चाय') || q.includes('chai')) {
      const teaProducts = products.filter(p => p.category === 'Tea');
      if (isEn) {
        return {
          text: 'Prabhukul Premium and Diamond Tea are curated from select Assam tea gardens for a rich liquor, bold aroma, and satisfying kadak cup:',
          products: teaProducts,
          link: '/shop?category=Tea',
          linkText: 'View Tea Collection'
        };
      }
      return {
        text: 'प्रभुकुल प्रीमियम और डायमंड टी असम के चुनिंदा बागानों की कड़क और खुशबूदार चाय पत्तियों से तैयार की जाती है:',
        products: teaProducts,
        link: '/shop?category=Tea',
        linkText: 'चाय संग्रह देखें'
      };
    }

    // 6. Wholesale / Dealership / B2B enquiry
    if (q.includes('wholesale') || q.includes('distributor') || q.includes('bulk') || q.includes('dealer') || q.includes('व्यापार') || q.includes('थोक') || q.includes('b2b') || q.includes('dealership')) {
      if (isEn) {
        return {
          text: 'For wholesale supply, distributorship, or institutional bulk buying, visit our "Trade & Connect Portal" to submit your business requirements directly to our executive team.',
          link: '/connect',
          linkText: 'Open Connect & Trade Portal'
        };
      }
      return {
        text: 'होलसेल, डिस्ट्रीब्यूटरशिप या बल्क सप्लाई के लिए आप हमारे "Trade & Connect Portal" पर सीधे फॉर्म भर सकते हैं या हमारी बिज़नेस टीम से संपर्क कर सकते हैं।',
        link: '/connect',
        linkText: 'Connect & Trade पोर्टल खोलें'
      };
    }

    // 7. General search across product catalog
    const matched = products.filter(p => 
      p.title.toLowerCase().includes(q) || 
      (p.description && p.description.toLowerCase().includes(q))
    ).slice(0, 3);

    if (matched.length > 0) {
      if (isEn) {
        return {
          text: `Found the following product matches for "${query}":`,
          products: matched,
          link: `/shop?q=${encodeURIComponent(query)}`,
          linkText: 'View Results in Store'
        };
      }
      return {
        text: `आपकी खोज "${query}" के लिए ये उत्पाद उपलब्ध हैं:`,
        products: matched,
        link: `/shop?q=${encodeURIComponent(query)}`,
        linkText: 'स्टोर में परिणाम देखें'
      };
    }

    // Default Fallback
    if (isEn) {
      return {
        text: 'I can assist you with Hathras Pure Hing, Ayurvedic Digestives, Special Combos, and website navigation. What would you like to explore?',
        suggestions: [
          'Show Bestselling Hing',
          'Digestives & Churan',
          'Delivery & Shipping info',
          'Wholesale & Trade inquiries'
        ],
        link: '/shop',
        linkText: 'View Entire Catalog'
      };
    }
    return {
      text: 'मैं समझ गया! आप हमारी वेबसाइट पर शुद्ध हींग (Super Compound, Bandhani, Dana), पाचक चूर्ण, मुखवास और स्पेशल कॉम्बो ऑर्डर कर सकते हैं। आप किस उत्पाद या जानकारी के बारे में जानना चाहते हैं?',
      suggestions: [
        'बेस्टसेलर हींग दिखाएं',
        'हजमे के पाचक उत्पाद',
        'डिलीवरी और पेमेंट के बारे में बताएं',
        'कस्टमर सपोर्ट से संपर्क करें'
      ],
      link: '/shop',
      linkText: 'पूरा कैटलॉग देखें'
    };
  };

  const handleSend = (textToSend) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: query
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const reply = generateReply(query, language);
      const botMsg = {
        id: Date.now() + 1,
        sender: 'bot',
        text: reply.text,
        products: reply.products || [],
        suggestions: reply.suggestions || [],
        link: reply.link,
        linkText: reply.linkText
      };
      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 450);
  };

  return (
    <>
      {/* Floating Bot Launcher (Bottom Right) */}
      <div className="fixed bottom-20 lg:bottom-6 right-2.5 sm:right-6 z-40 select-none">
        {!isOpen ? (
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Open Prabhukul AI Assistant"
            className="group relative flex items-center bg-[#3E0F12] text-white p-1 sm:pl-2 sm:pr-3.5 sm:py-1.5 rounded-full shadow-[0_6px_20px_rgba(45,11,12,0.35)] border border-[#E6B747]/80 hover:scale-[1.05] active:scale-95 transition-all duration-200 cursor-pointer"
          >
            {/* Indian Lady Avatar */}
            <div className="relative w-10 h-10 sm:w-8 sm:h-8 rounded-full overflow-hidden border-2 border-[#E6B747] shadow-sm shrink-0 bg-[#FAF6F0]">
              <img
                src={aiAvatarImg}
                alt="Prabhukul AI Guide"
                className="w-full h-full object-cover object-top"
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 sm:w-2 sm:h-2 rounded-full bg-emerald-500 border border-white" />
            </div>

            {/* Text hidden on small mobile to keep it sleek & compact; visible on sm+ */}
            <div className="hidden sm:flex flex-col text-left ml-2">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold tracking-wide">Prabhukul AI</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <span className="text-[9px] text-amber-200/90 font-medium">Guide & Help</span>
            </div>
          </button>
        ) : null}
      </div>

      {/* AI Assistant Chat Window Drawer/Modal */}
      {isOpen && (
        <div className="fixed inset-x-2 bottom-20 sm:bottom-6 sm:inset-x-auto sm:right-6 z-50 w-auto sm:w-[360px] max-h-[75vh] sm:max-h-[85vh] h-[450px] sm:h-[510px] bg-white rounded-2xl shadow-[0_16px_50px_rgba(45,11,12,0.35)] border border-[#E8DDD0] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-3 duration-200">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-[#3E0F12] to-[#5C161A] text-white p-2.5 sm:p-3 flex items-center justify-between shadow-md">
            <div className="flex items-center gap-2">
              {/* Indian Lady Avatar */}
              <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border-2 border-[#E6B747] shadow-sm shrink-0 bg-[#FAF6F0]">
                <img
                  src={aiAvatarImg}
                  alt="Prabhukul AI Guide"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-xs sm:text-sm font-bold tracking-wide">Prabhukul AI Guide</h3>
                  <img
                    src={logoImg}
                    alt="Prabhukul Logo"
                    className="h-3.5 sm:h-4 object-contain brightness-0 invert opacity-90"
                  />
                </div>
                <p className="text-[9px] sm:text-[10px] text-amber-200/80">
                  {language === 'hi' ? 'हींग एवं पाचक स्मार्ट गाइड' : 'Hing & Digestives Smart Guide'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Language Switcher Pill (Hindi / English) */}
              <div className="flex items-center bg-white/10 p-0.5 rounded-full border border-amber-300/40 text-[9px] sm:text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => setLanguage('hi')}
                  className={`px-1.5 py-0.5 rounded-full transition-all cursor-pointer ${
                    language === 'hi'
                      ? 'bg-[#E6B747] text-[#3E0F12] shadow-xs'
                      : 'text-white/80 hover:text-white'
                  }`}
                  title="Switch to Hindi"
                >
                  हिन्दी
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`px-1.5 py-0.5 rounded-full transition-all cursor-pointer ${
                    language === 'en'
                      ? 'bg-[#E6B747] text-[#3E0F12] shadow-xs'
                      : 'text-white/80 hover:text-white'
                  }`}
                  title="Switch to English"
                >
                  EN
                </button>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 bg-[#FAF6F0]/40 text-[11px] sm:text-xs text-gray-800">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] sm:max-w-[85%] rounded-2xl px-3 py-2 sm:px-3.5 sm:py-2.5 shadow-xs leading-relaxed whitespace-pre-wrap ${
                    msg.sender === 'user'
                      ? 'bg-[#3E0F12] text-white rounded-br-xs'
                      : 'bg-white text-gray-800 border border-amber-100 rounded-bl-xs'
                  }`}
                >
                  {msg.text}

                  {/* Product Recommendation Cards inside Chat */}
                  {msg.products && msg.products.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-amber-100/70 space-y-1.5">
                      {msg.products.map(p => (
                        <div
                          key={p.id}
                          className="flex items-center gap-2 bg-[#FAF6F0] p-1.5 rounded-lg border border-[#E8DDD0] hover:border-[#D4A64A] transition-colors"
                        >
                          <img
                            src={p.image}
                            alt={p.title}
                            className="w-9 h-9 sm:w-10 sm:h-10 object-contain rounded bg-white p-0.5 border border-gray-100"
                          />
                          <div className="flex-1 min-w-0 text-left">
                            <p className="font-semibold text-gray-900 truncate text-[10px] sm:text-[11px]">{p.title}</p>
                            <p className="text-[10px] text-[#3E0F12] font-bold">₹{p.price}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              addToCart(p, 1);
                              setIsOpen(false);
                              navigate('/cart');
                            }}
                            className="p-1 sm:p-1.5 rounded bg-[#3E0F12] text-white hover:bg-[#2D0B0C] transition-colors cursor-pointer"
                            title={language === 'hi' ? 'कार्ट में जोड़ें' : 'Add to cart'}
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Action Link Button */}
                  {msg.link && (
                    <div className="mt-1.5 text-left">
                      <Link
                        to={msg.link}
                        onClick={() => setIsOpen(false)}
                        className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold text-[#8D1B1C] hover:text-[#5C161A] underline"
                      >
                        {msg.linkText || (language === 'hi' ? 'और जानें' : 'Learn More')}
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  )}
                </div>

                {/* Quick Suggestion Pills */}
                {msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5 max-w-[95%]">
                    {msg.suggestions.map((sug, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleSend(sug)}
                        className="text-[9px] sm:text-[10px] font-medium bg-white text-[#5C161A] border border-[#E6B747]/70 hover:bg-[#FAF6F0] px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full transition-colors cursor-pointer text-left"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-1.5 text-gray-400 bg-white border border-gray-100 px-3 py-1.5 rounded-2xl w-fit">
                <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:0.4s]" />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Footer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-2 sm:p-2.5 bg-white border-t border-[#E8DDD0] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={language === 'hi' ? 'हींग, पाचक, ऑर्डर के बारे में पूछें...' : 'Ask about Hing, digestives, orders...'}
              className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-3 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#8D1B1C]"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#3E0F12] text-white flex items-center justify-center hover:bg-[#2D0B0C] disabled:opacity-40 disabled:cursor-not-allowed transition-all shrink-0 cursor-pointer"
            >
              <Send className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
