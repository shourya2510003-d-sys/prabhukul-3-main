import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, Users, Play, Heart, ChevronDown, ChevronLeft, ChevronRight, 
  ExternalLink, Copy, Bookmark, Sparkles, Image as ImageIcon, Video, ArrowUpRight, MessageSquare, Calendar
} from 'lucide-react';
import { 
  LineChart, Line, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

// Data for simulated real-time updates
const initialFollowerData = [
  { name: 'Apr 12', uv: 80000 },
  { name: 'Apr 19', uv: 95000 },
  { name: 'Apr 26', uv: 105000 },
  { name: 'May 3', uv: 110000 },
  { name: 'May 10', uv: 128700 },
];

const platformData = [
  { name: 'Instagram', value: 45.6, color: '#ec4899' },
  { name: 'TikTok', value: 25.8, color: '#000000' },
  { name: 'Facebook', value: 15.4, color: '#3b82f6' },
  { name: 'Twitter', value: 8.7, color: '#38bdf8' },
  { name: 'YouTube', value: 4.5, color: '#ef4444' },
];

const sparklineData1 = [{v: 10},{v: 15},{v: 12},{v: 25},{v: 22},{v: 30},{v: 28}];
const sparklineData2 = [{v: 20},{v: 18},{v: 22},{v: 24},{v: 21},{v: 28},{v: 29}];

const TopMetric = ({ title, value, change, isPositive, icon: Icon, iconColor, iconBg, sparklineData, color }) => (
  <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 flex flex-col justify-between h-[140px]">
    <div className="flex items-start gap-4">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${iconBg}`}>
        <Icon className={`w-6 h-6 ${iconColor}`} />
      </div>
      <div>
        <p className="text-gray-500 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
      </div>
    </div>
    <div className="flex items-end justify-between mt-4">
      <div className="flex flex-col">
        <div className={`flex items-center gap-1 text-sm font-bold ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
          <ArrowUpRight className="w-4 h-4" />
          {change}
        </div>
        <span className="text-xs text-gray-400 font-medium mt-1">vs May 5 - May 11</span>
      </div>
      <div className="w-24 h-12">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={sparklineData}>
            <Line type="monotone" dataKey="v" stroke={color} strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  </div>
);

export default function Dashboard() {
  const [followerCount, setFollowerCount] = useState(128700);
  const [followerData, setFollowerData] = useState(initialFollowerData);

  // Simulate real-time data fluctuations
  useEffect(() => {
    const interval = setInterval(() => {
      // Fluctuate the last data point slightly
      setFollowerCount(prev => prev + Math.floor(Math.random() * 5) - 1);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Update chart data array with new count
    setFollowerData(prev => {
      const newData = [...prev];
      newData[newData.length - 1].uv = followerCount;
      return newData;
    });
  }, [followerCount]);

  return (
    <div className="space-y-6 pb-20 relative">
      
      {/* Header section */}
      <div>
        <h2 className="text-3xl font-extrabold text-gray-900">Hey Ava!👋</h2>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-2">
          <p className="text-gray-500 font-medium">Here's what's happening with your social channels today.</p>
          <div className="mt-4 sm:mt-0 flex items-center bg-white border border-gray-200 rounded-full px-4 py-2 shadow-sm cursor-pointer hover:bg-gray-50 transition-colors">
            <Calendar className="w-4 h-4 text-gray-500 mr-2" />
            <span className="text-sm font-bold text-gray-700">May 12 - May 18, 2025</span>
            <ChevronDown className="w-4 h-4 text-gray-500 ml-2" />
          </div>
        </div>
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <TopMetric 
          title="Total Engagement" 
          value="24.8K" 
          change="18.6%" 
          isPositive={true}
          icon={TrendingUp} iconColor="text-pink-500" iconBg="bg-pink-100"
          sparklineData={sparklineData1} color="#ec4899"
        />
        <TopMetric 
          title="Followers" 
          value={(followerCount / 1000).toFixed(1) + 'K'} 
          change="12.3%" 
          isPositive={true}
          icon={Users} iconColor="text-purple-600" iconBg="bg-purple-100"
          sparklineData={sparklineData2} color="#9333ea"
        />
        <TopMetric 
          title="Impressions" 
          value="1.3M" 
          change="22.1%" 
          isPositive={true}
          icon={Play} iconColor="text-blue-500" iconBg="bg-blue-100"
          sparklineData={sparklineData1} color="#3b82f6"
        />
        <TopMetric 
          title="Avg. Engagement Rate" 
          value="5.2%" 
          change="8.7%" 
          isPositive={true}
          icon={Heart} iconColor="text-pink-500" iconBg="bg-pink-100"
          sparklineData={sparklineData2} color="#ec4899"
        />
      </div>

      {/* Middle Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Post Calendar Widget */}
        <div className="lg:col-span-1 bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-gray-500" />
              Post Calendar
            </h3>
            <div className="flex items-center gap-2">
              <div className="flex bg-gray-100 p-1 rounded-lg">
                <button className="px-3 py-1 text-xs font-bold bg-purple-600 text-white rounded-md shadow-sm">Week</button>
                <button className="px-3 py-1 text-xs font-bold text-gray-500 hover:text-gray-700">Month</button>
              </div>
              <div className="flex items-center bg-gray-50 border border-gray-200 rounded-lg">
                <button className="px-2 py-1.5 border-r border-gray-200 hover:bg-gray-100"><ChevronLeft className="w-4 h-4 text-gray-500"/></button>
                <span className="px-3 py-1 text-xs font-bold text-gray-700">Today</span>
                <button className="px-2 py-1.5 border-l border-gray-200 hover:bg-gray-100"><ChevronRight className="w-4 h-4 text-gray-500"/></button>
              </div>
            </div>
          </div>
          
          <div className="relative h-64 overflow-hidden border border-gray-100 rounded-xl bg-gray-50/50 p-2">
            {/* Simple mock calendar grid */}
            <div className="grid grid-cols-7 gap-1 h-full relative">
              {['Mon\n12', 'Tue\n13', 'Wed\n14', 'Thu\n15', 'Fri\n16', 'Sat\n17', 'Sun\n18'].map((day, i) => (
                <div key={i} className="text-center text-[10px] font-semibold text-gray-400 whitespace-pre-line border-r border-gray-100 last:border-0 pt-2">
                  {day}
                  {i===2 && <div className="mt-1 w-6 h-6 bg-purple-100 rounded-full mx-auto flex items-center justify-center text-purple-600 font-bold">14</div>}
                </div>
              ))}
              
              {/* Mock events */}
              <div className="absolute top-12 left-[5%] w-[18%] bg-white rounded-lg shadow-sm border border-gray-100 p-1">
                <div className="flex items-center gap-1 text-[8px] font-bold text-gray-500 mb-1"><div className="w-1.5 h-1.5 rounded-full bg-pink-500"></div>9:30 AM</div>
                <div className="h-8 bg-gray-200 rounded object-cover overflow-hidden"><img src="https://images.unsplash.com/photo-1515378960530-7c0da6229b92?auto=format&fit=crop&w=50&h=50" alt="" className="w-full h-full object-cover"/></div>
              </div>

              <div className="absolute top-24 left-[20%] w-[18%] bg-white rounded-lg shadow-sm border border-gray-100 p-1">
                <div className="flex items-center gap-1 text-[8px] font-bold text-gray-500 mb-1"><div className="w-1.5 h-1.5 rounded-full bg-black"></div>12:00 PM</div>
                <div className="h-8 bg-gray-200 rounded object-cover overflow-hidden"><img src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=50&h=50" alt="" className="w-full h-full object-cover"/></div>
              </div>

              <div className="absolute top-10 left-[45%] w-[18%] bg-white rounded-lg shadow-sm border border-gray-100 p-1">
                <div className="flex items-center gap-1 text-[8px] font-bold text-gray-500 mb-1"><div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>9:15 AM</div>
                <div className="h-8 bg-gray-200 rounded object-cover overflow-hidden"><img src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=50&h=50" alt="" className="w-full h-full object-cover"/></div>
              </div>
            </div>
          </div>
        </div>

        {/* Follower Growth */}
        <div className="lg:col-span-1 bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Follower Growth</h3>
            <button className="text-xs font-bold px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">View Details</button>
          </div>
          <div className="flex items-end gap-3 mb-6">
            <h2 className="text-3xl font-extrabold text-gray-900">{(followerCount / 1000).toFixed(1)}K</h2>
            <div className="flex items-center gap-1 text-sm font-bold text-green-500 mb-1">
              <ArrowUpRight className="w-4 h-4" /> 12.3%
            </div>
          </div>
          <div className="h-48 w-full mt-auto">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={followerData}>
                <defs>
                  <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#9ca3af'}} />
                <Tooltip />
                <Area type="monotone" dataKey="uv" stroke="#a855f7" strokeWidth={3} fillOpacity={1} fill="url(#colorUv)" isAnimationActive={false}/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Platform Breakdown */}
        <div className="lg:col-span-1 bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
          <h3 className="font-bold text-gray-900 mb-6">Platform Breakdown</h3>
          <div className="flex flex-col md:flex-row items-center justify-between h-full">
            <div className="w-40 h-40 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={platformData}
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                    stroke="none"
                  >
                    {platformData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[10px] font-bold text-gray-400">Total</span>
                <span className="text-[10px] font-bold text-gray-400 -mt-1">Engagement</span>
                <span className="text-lg font-extrabold text-gray-900 mt-0.5">24.8K</span>
              </div>
            </div>
            <div className="mt-6 md:mt-0 space-y-3 w-full md:w-auto">
              {platformData.map(p => (
                <div key={p.name} className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{backgroundColor: p.color}}></div>
                    <span className="text-xs font-semibold text-gray-600">{p.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-gray-900">{p.value}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-20">
        
        {/* Campaign Performance */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-900">Campaign Performance</h3>
            <button className="text-xs font-bold px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">View All</button>
          </div>
          
          <div className="flex items-start gap-4 mb-6">
            <div className="w-20 h-16 rounded-xl bg-pink-50 overflow-hidden relative border border-pink-100">
               <img src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=100&h=100" alt="product" className="w-full h-full object-cover opacity-80" />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-gray-900 text-sm">Summer Glow Collection</h4>
              <p className="text-xs text-gray-500 font-medium">May 1 - May 31, 2025</p>
            </div>
            <span className="px-2.5 py-1 bg-green-100 text-green-600 text-[10px] font-bold rounded-full">Active</span>
          </div>

          <div className="grid grid-cols-4 gap-2 mb-6">
            <div>
              <p className="text-[10px] font-semibold text-gray-400">Reach</p>
              <p className="font-bold text-sm text-gray-900">320.7K</p>
              <p className="text-[10px] font-bold text-green-500">↗ 23.4%</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold text-gray-400">Engagement</p>
              <p className="font-bold text-sm text-gray-900">18.6K</p>
              <p className="text-[10px] font-bold text-green-500">↗ 18.7%</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold text-gray-400">Clicks</p>
              <p className="font-bold text-sm text-gray-900">7.2K</p>
              <p className="text-[10px] font-bold text-green-500">↗ 35.1%</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold text-gray-400">Conversions</p>
              <p className="font-bold text-sm text-gray-900">1.3K</p>
              <p className="text-[10px] font-bold text-green-500">↗ 28.6%</p>
            </div>
          </div>

          <div className="mt-auto">
            <div className="flex justify-between text-xs font-bold mb-2">
              <span className="text-gray-500">Budget Used</span>
              <span className="text-gray-900">72%</span>
            </div>
            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mb-6">
              <div className="h-full bg-purple-600 rounded-full" style={{width: '72%'}}></div>
            </div>
            <button className="w-full py-2.5 bg-white border border-purple-200 text-purple-700 font-bold text-sm rounded-xl hover:bg-purple-50 transition-colors">
              View Report
            </button>
          </div>
        </div>

        {/* Top Content */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-900">Top Content</h3>
            <button className="text-xs font-bold px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">View All</button>
          </div>
          
          <div className="space-y-4">
            {[
              { id: 1, title: '5 Skincare Tips for Glowing Skin ✨', date: 'May 8, 2025', eng: '9.8K', up: '24.5%', plat: 'Instagram', color: 'bg-amber-100 text-amber-600' },
              { id: 2, title: 'Morning Routine in 60 Sec ☀️', date: 'May 6, 2025', eng: '7.6K', up: '18.2%', plat: 'TikTok', color: 'bg-gray-800 text-white' },
              { id: 3, title: 'Productivity Hacks You Must Try 🚀', date: 'May 4, 2025', eng: '6.3K', up: '15.7%', plat: 'Twitter', color: 'bg-amber-100 text-amber-600' },
            ].map((item, i) => (
              <div key={item.id} className="flex items-center gap-4">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${item.color}`}>
                  {item.id}
                </div>
                <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden shrink-0 border border-gray-200 relative">
                  <img src={`https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=50&h=50&q=80&rand=${i}`} alt="" className="w-full h-full object-cover" />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center">
                    <span className="text-[8px]">●</span>
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-gray-900 text-xs truncate">{item.title}</h4>
                  <p className="text-[10px] font-medium text-gray-500 mt-0.5">{item.date}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-semibold text-gray-400">Engagement</p>
                  <p className="text-xs font-bold text-gray-900">{item.eng}</p>
                  <p className="text-[10px] font-bold text-green-500">↗ {item.up}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Caption Ideas */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-500" />
              AI Caption Ideas
            </h3>
            <button className="text-[10px] font-bold px-3 py-1.5 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-colors flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Generate More
            </button>
          </div>
          
          <div className="space-y-3">
            {[
              { text: '"Sunshine, good vibes, and glowing skin. That\'s the mood today. ☀️💖"', tags: ['Friendly', 'Bright', 'Popular'] },
              { text: '"Confidence is the best glow. Wear it daily. ✨"', tags: ['Motivational', 'Short'] },
              { text: '"Skincare isn\'t a trend, it\'s a lifestyle. 🌿 Invest in your skin, it will thank you."', tags: ['Warm', 'Engaging'] }
            ].map((idea, i) => (
              <div key={i} className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 hover:border-purple-200 transition-colors group relative">
                <div className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-gray-700 leading-relaxed mb-2">{idea.text}</p>
                    <div className="flex gap-2">
                      {idea.tags.map(t => (
                        <span key={t} className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-white text-gray-500 border border-gray-200 shadow-sm">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2">
                  <button className="p-1.5 bg-white text-gray-500 hover:text-purple-600 rounded-md shadow-sm border border-gray-200"><Copy className="w-3.5 h-3.5" /></button>
                  <button className="p-1.5 bg-white text-gray-500 hover:text-purple-600 rounded-md shadow-sm border border-gray-200"><Bookmark className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Floating Bottom AI Bar */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 ml-32 z-40 w-[600px] max-w-[90vw]">
        <div className="bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 p-[1px] rounded-full shadow-2xl">
          <div className="bg-white/95 backdrop-blur-md rounded-full px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3 pl-2">
              <Sparkles className="w-5 h-5 text-purple-500" />
              <span className="font-bold text-sm text-gray-700">AI Assistant</span>
              <span className="text-xs text-gray-400 font-medium hidden sm:inline">Need help with content ideas, captions, or strategy?</span>
            </div>
            <button className="bg-white border border-gray-200 shadow-sm text-gray-700 font-bold text-xs px-4 py-2 rounded-full flex items-center gap-2 hover:bg-gray-50 transition-colors">
              <MessageSquare className="w-4 h-4 text-purple-500" />
              Ask AI Assistant
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
