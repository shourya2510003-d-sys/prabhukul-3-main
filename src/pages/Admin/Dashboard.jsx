import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, Users, Play, Heart, ChevronDown, ChevronLeft, ChevronRight, 
  ExternalLink, Copy, Bookmark, Sparkles, Image as ImageIcon, Video, ArrowUpRight, MessageSquare, Calendar, Plus
} from 'lucide-react';
import { 
  LineChart, Line, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

const platformData = [
  { name: 'Instagram', value: 45.6, color: '#ec4899' },
  { name: 'TikTok', value: 25.8, color: '#000000' },
  { name: 'Facebook', value: 15.4, color: '#3b82f6' },
  { name: 'Twitter', value: 8.7, color: '#38bdf8' },
  { name: 'YouTube', value: 4.5, color: '#ef4444' },
];

const sparklineData1 = [{v: 10},{v: 15},{v: 12},{v: 25},{v: 22},{v: 30},{v: 28}];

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
        <span className="text-xs text-gray-400 font-medium mt-1">vs Last Week</span>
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
  const [followerData, setFollowerData] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [posts, setPosts] = useState([]);
  const [followerCount, setFollowerCount] = useState(0);

  const fetchData = async () => {
    try {
      const [fRes, cRes, pRes] = await Promise.all([
        fetch('http://localhost:4000/api/followers'),
        fetch('http://localhost:4000/api/campaigns'),
        fetch('http://localhost:4000/api/posts')
      ]);
      const followers = await fRes.json();
      const camps = await cRes.json();
      const content = await pRes.json();

      if (followers.length > 0) {
        setFollowerData(followers.map(f => ({ name: f.date, uv: f.count })));
        setFollowerCount(followers[followers.length - 1].count);
      }
      setCampaigns(camps);
      setPosts(content);
    } catch (err) {
      console.error('Error fetching data, backend might be down', err);
    }
  };

  useEffect(() => {
    fetchData();
    // Re-fetch every 5 seconds to get real-time updates from DB
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6 pb-20 relative">
      
      {/* Header section */}
      <div>
        <h2 className="text-3xl font-extrabold text-gray-900">Hey Ava!👋</h2>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-2">
          <p className="text-gray-500 font-medium">Here's what's happening with your social channels today.</p>
          <div className="flex items-center gap-3">
             <button onClick={() => fetch('http://localhost:4000/api/seed', {method:'POST'}).then(fetchData)} className="mt-4 sm:mt-0 flex items-center bg-purple-100 text-purple-600 rounded-full px-4 py-2 shadow-sm font-bold text-sm hover:bg-purple-200 transition-colors">
               Seed DB
             </button>
             <div className="mt-4 sm:mt-0 flex items-center bg-white border border-gray-200 rounded-full px-4 py-2 shadow-sm cursor-pointer hover:bg-gray-50 transition-colors">
               <Calendar className="w-4 h-4 text-gray-500 mr-2" />
               <span className="text-sm font-bold text-gray-700">May 12 - May 18, 2025</span>
               <ChevronDown className="w-4 h-4 text-gray-500 ml-2" />
             </div>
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
          value={followerCount > 0 ? (followerCount / 1000).toFixed(1) + 'K' : '...'} 
          change="12.3%" 
          isPositive={true}
          icon={Users} iconColor="text-purple-600" iconBg="bg-purple-100"
          sparklineData={followerData.map(d => ({ v: d.uv }))} color="#9333ea"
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
          sparklineData={sparklineData1} color="#ec4899"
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
            </div>
          </div>
          
          <div className="relative h-64 overflow-hidden border border-gray-100 rounded-xl bg-gray-50/50 p-2">
            <div className="grid grid-cols-7 gap-1 h-full relative">
              {['Mon\n12', 'Tue\n13', 'Wed\n14', 'Thu\n15', 'Fri\n16', 'Sat\n17', 'Sun\n18'].map((day, i) => (
                <div key={i} className="text-center text-[10px] font-semibold text-gray-400 whitespace-pre-line border-r border-gray-100 last:border-0 pt-2">
                  {day}
                  {i===2 && <div className="mt-1 w-6 h-6 bg-purple-100 rounded-full mx-auto flex items-center justify-center text-purple-600 font-bold">14</div>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Follower Growth */}
        <div className="lg:col-span-1 bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Follower Growth</h3>
            <button className="text-xs font-bold px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">Edit Data</button>
          </div>
          <div className="flex items-end gap-3 mb-6">
            <h2 className="text-3xl font-extrabold text-gray-900">{followerCount > 0 ? (followerCount / 1000).toFixed(1) + 'K' : '0'}</h2>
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
                <Area type="monotone" dataKey="uv" stroke="#a855f7" strokeWidth={3} fillOpacity={1} fill="url(#colorUv)" isAnimationActive={true}/>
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
                  <Pie data={platformData} innerRadius={50} outerRadius={80} paddingAngle={2} dataKey="value" stroke="none">
                    {platformData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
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
            <button className="text-[10px] font-bold px-2 py-1 bg-purple-100 text-purple-600 rounded flex items-center gap-1"><Plus className="w-3 h-3"/> New</button>
          </div>
          
          {campaigns.length > 0 ? campaigns.map(camp => (
            <div key={camp.id} className="mb-6 border-b border-gray-100 pb-6 last:border-0 last:pb-0">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-20 h-16 rounded-xl bg-pink-50 overflow-hidden relative border border-pink-100">
                  <img src={camp.imageUrl} alt="campaign" className="w-full h-full object-cover opacity-80" />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-gray-900 text-sm">{camp.title}</h4>
                  <p className="text-xs text-gray-500 font-medium">{camp.dateRange}</p>
                </div>
                <span className="px-2.5 py-1 bg-green-100 text-green-600 text-[10px] font-bold rounded-full">{camp.status}</span>
              </div>

              <div className="grid grid-cols-4 gap-2 mb-4">
                <div>
                  <p className="text-[10px] font-semibold text-gray-400">Reach</p>
                  <p className="font-bold text-sm text-gray-900">{camp.reach}K</p>
                  <p className="text-[10px] font-bold text-green-500">↗ {camp.reachUp}%</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-gray-400">Engagement</p>
                  <p className="font-bold text-sm text-gray-900">{camp.engagement}K</p>
                  <p className="text-[10px] font-bold text-green-500">↗ {camp.engagementUp}%</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-gray-400">Clicks</p>
                  <p className="font-bold text-sm text-gray-900">{camp.clicks}K</p>
                  <p className="text-[10px] font-bold text-green-500">↗ {camp.clicksUp}%</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-gray-400">Conv.</p>
                  <p className="font-bold text-sm text-gray-900">{camp.conversions}K</p>
                  <p className="text-[10px] font-bold text-green-500">↗ {camp.conversionsUp}%</p>
                </div>
              </div>

              <div className="mt-auto">
                <div className="flex justify-between text-xs font-bold mb-2">
                  <span className="text-gray-500">Budget Used</span>
                  <span className="text-gray-900">{camp.budgetUsed}%</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mb-2">
                  <div className="h-full bg-purple-600 rounded-full" style={{width: `${camp.budgetUsed}%`}}></div>
                </div>
              </div>
            </div>
          )) : (
            <p className="text-sm text-gray-500">No campaigns found. Click Seed DB.</p>
          )}
        </div>

        {/* Top Content */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-900">Top Content</h3>
            <button className="text-[10px] font-bold px-2 py-1 bg-purple-100 text-purple-600 rounded flex items-center gap-1"><Plus className="w-3 h-3"/> New</button>
          </div>
          
          <div className="space-y-4">
            {posts.length > 0 ? posts.map((item, i) => (
              <div key={item.id} className="flex items-center gap-4">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${item.colorClass}`}>
                  {i + 1}
                </div>
                <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden shrink-0 border border-gray-200 relative">
                  <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-gray-900 text-xs truncate">{item.title}</h4>
                  <p className="text-[10px] font-medium text-gray-500 mt-0.5">{item.date}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-semibold text-gray-400">Engagement</p>
                  <p className="text-xs font-bold text-gray-900">{item.engagement}K</p>
                  <p className="text-[10px] font-bold text-green-500">↗ {item.engagementUp}%</p>
                </div>
              </div>
            )) : (
              <p className="text-sm text-gray-500">No posts found.</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
