import React, { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import {
  Eye,
  Users,
  Clock,
  TrendingDown,
  TrendingUp,
  Activity,
} from "lucide-react";

// ─── Static Data ────────────────────────────────────────────────────────────

const generate30DayTraffic = () => {
  const data = [];
  for (let i = 1; i <= 30; i++) {
    const label = i <= 12 ? `Aug ${i + 18}` : `Sep ${i - 12}`;
    data.push({
      date: label,
      visitors: Math.floor(Math.random() * 900 + 300),
      pageViews: Math.floor(Math.random() * 2200 + 800),
    });
  }
  return data;
};

const trafficData = generate30DayTraffic();

const trafficBySource = [
  { source: "Direct", visits: 5240, color: "#8D1B1C" },
  { source: "Organic Search", visits: 4180, color: "#E6B747" },
  { source: "Social Media", visits: 1920, color: "#2D0B0C" },
  { source: "Referral", visits: 1060, color: "#B45309" },
];

const topPages = [
  { url: "/", label: "Home", views: 14320, avgTime: "2m 41s", bounce: "34.1%" },
  { url: "/products", label: "/products", views: 9870, avgTime: "3m 12s", bounce: "28.5%" },
  { url: "/products/turmeric-gold", label: "/products/turmeric-gold", views: 6540, avgTime: "4m 05s", bounce: "22.3%" },
  { url: "/products/rasam-masala", label: "/products/rasam-masala", views: 5210, avgTime: "3m 48s", bounce: "25.7%" },
  { url: "/about", label: "/about", views: 3980, avgTime: "1m 58s", bounce: "44.2%" },
  { url: "/blog", label: "/blog", views: 3450, avgTime: "2m 22s", bounce: "39.8%" },
  { url: "/contact", label: "/contact", views: 2760, avgTime: "1m 14s", bounce: "52.1%" },
  { url: "/products/coriander-seeds", label: "/products/coriander-seeds", views: 2340, avgTime: "3m 33s", bounce: "21.9%" },
];

const topProducts = [
  { name: "Prabhukul Turmeric Gold Powder", views: 6540, wishlist: 312, addedToCart: 187 },
  { name: "Rasam Masala – Ancestral Blend", views: 5210, wishlist: 265, addedToCart: 154 },
  { name: "Coriander Seeds – Sun-Dried", views: 2340, wishlist: 198, addedToCart: 121 },
  { name: "Sambar Powder – Heritage Recipe", views: 2180, wishlist: 176, addedToCart: 109 },
  { name: "Red Chilli Powder – Byadagi", views: 1970, wishlist: 143, addedToCart: 98 },
  { name: "Garam Masala – Whole Spice Blend", views: 1820, wishlist: 131, addedToCart: 84 },
  { name: "Mustard Seeds – Black Premium", views: 1640, wishlist: 118, addedToCart: 76 },
  { name: "Cumin Seeds – Hand-Picked", views: 1490, wishlist: 107, addedToCart: 68 },
];

// ─── Sub-Components ──────────────────────────────────────────────────────────

const StatCard = ({ icon: Icon, label, value, sub, trend, trendUp, color }) => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col gap-3 hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between">
      <span className="text-sm font-medium text-gray-500">{label}</span>
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center"
        style={{ backgroundColor: `${color}18` }}
      >
        <Icon size={20} style={{ color }} />
      </div>
    </div>
    <div>
      <p className="text-3xl font-bold text-gray-800">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
    {trend && (
      <div className="flex items-center gap-1">
        {trendUp ? (
          <TrendingUp size={14} className="text-emerald-500" />
        ) : (
          <TrendingDown size={14} className="text-rose-500" />
        )}
        <span
          className={`text-xs font-semibold ${
            trendUp ? "text-emerald-600" : "text-rose-500"
          }`}
        >
          {trend}
        </span>
        <span className="text-xs text-gray-400">vs last 30 days</span>
      </div>
    )}
  </div>
);

const SectionHeader = ({ title, subtitle }) => (
  <div className="mb-4">
    <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
    {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
  </div>
);

const CustomAreaTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3 text-sm">
        <p className="font-semibold text-gray-700 mb-1">{label}</p>
        {payload.map((p) => (
          <p key={p.name} style={{ color: p.color }} className="text-xs">
            {p.name === "pageViews" ? "Page Views" : "Visitors"}:{" "}
            <span className="font-bold">{p.value.toLocaleString()}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const CustomBarTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg px-4 py-3 text-sm">
        <p className="font-semibold text-gray-700 mb-1">{label}</p>
        <p className="text-xs text-gray-600">
          Visits:{" "}
          <span className="font-bold text-gray-800">
            {payload[0].value.toLocaleString()}
          </span>
        </p>
      </div>
    );
  }
  return null;
};

// ─── Main Component ──────────────────────────────────────────────────────────

const AnalyticsPage = () => {
  const [liveVisitors, setLiveVisitors] = useState(12400);

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveVisitors((prev) => {
        const delta = Math.floor(Math.random() * 41) - 20; // -20 to +20
        return Math.max(12200, Math.min(12600, prev + delta));
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const formatVisitors = (v) => {
    if (v >= 1000) return `${(v / 1000).toFixed(1)}K`;
    return v.toString();
  };

  const statCards = [
    {
      icon: Eye,
      label: "Total Page Views",
      value: "48.2K",
      sub: "Last 30 days",
      trend: "+11.4%",
      trendUp: true,
      color: "#8D1B1C",
    },
    {
      icon: Users,
      label: "Unique Visitors",
      value: formatVisitors(liveVisitors),
      sub: "Live · updates every 3s",
      trend: "+8.7%",
      trendUp: true,
      color: "#E6B747",
    },
    {
      icon: Clock,
      label: "Avg Session Duration",
      value: "2m 34s",
      sub: "Per visitor",
      trend: "+0m 18s",
      trendUp: true,
      color: "#2D0B0C",
    },
    {
      icon: Activity,
      label: "Bounce Rate",
      value: "38.2%",
      sub: "Lower is better",
      trend: "-3.1%",
      trendUp: true,
      color: "#B45309",
    },
  ];

  const xAxisTick = ({ x, y, payload, index }) => {
    if (index % 5 !== 0) return null;
    return (
      <text x={x} y={y + 14} fill="#9CA3AF" fontSize={11} textAnchor="middle">
        {payload.value}
      </text>
    );
  };

  return (
    <div className="min-h-screen p-6 md:p-8" style={{ backgroundColor: "#FAF6F0" }}>
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <div
            className="w-1.5 h-7 rounded-full"
            style={{ backgroundColor: "#8D1B1C" }}
          />
          <h1 className="text-2xl font-bold text-gray-800">Analytics</h1>
        </div>
        <p className="text-sm text-gray-500 ml-4">
          Real-time insights into your store&apos;s traffic and performance
        </p>
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {statCards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
        {/* 30-Day Traffic Trend */}
        <div className="xl:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <SectionHeader
            title="30-Day Traffic Trend"
            subtitle="Page views vs unique visitors over the past month"
          />
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart
              data={trafficData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="gradPageViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8D1B1C" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#8D1B1C" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradVisitors" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#E6B747" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#E6B747" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="date"
                tick={xAxisTick}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#9CA3AF", fontSize: 11 }}
                tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)}
              />
              <Tooltip content={<CustomAreaTooltip />} />
              <Area
                type="monotone"
                dataKey="pageViews"
                stroke="#8D1B1C"
                strokeWidth={2.5}
                fill="url(#gradPageViews)"
                dot={false}
                activeDot={{ r: 5, fill: "#8D1B1C", stroke: "#fff", strokeWidth: 2 }}
              />
              <Area
                type="monotone"
                dataKey="visitors"
                stroke="#E6B747"
                strokeWidth={2.5}
                fill="url(#gradVisitors)"
                dot={false}
                activeDot={{ r: 5, fill: "#E6B747", stroke: "#fff", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-6 mt-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#8D1B1C" }} />
              <span className="text-xs text-gray-500">Page Views</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#E6B747" }} />
              <span className="text-xs text-gray-500">Unique Visitors</span>
            </div>
          </div>
        </div>

        {/* Traffic by Source */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <SectionHeader
            title="Traffic by Source"
            subtitle="Visits breakdown by acquisition channel"
          />
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={trafficBySource}
              margin={{ top: 5, right: 5, left: -30, bottom: 0 }}
              barSize={32}
            >
              <XAxis
                dataKey="source"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#9CA3AF", fontSize: 10 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#9CA3AF", fontSize: 11 }}
                tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)}
              />
              <Tooltip content={<CustomBarTooltip />} cursor={{ fill: "#F9F5F0" }} />
              <Bar dataKey="visits" radius={[6, 6, 0, 0]}>
                {trafficBySource.map((entry) => (
                  <Cell key={entry.source} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2.5">
            {trafficBySource.map((src) => {
              const total = trafficBySource.reduce((a, b) => a + b.visits, 0);
              const pct = ((src.visits / total) * 100).toFixed(1);
              return (
                <div key={src.source} className="flex items-center gap-3">
                  <div
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: src.color }}
                  />
                  <span className="text-xs text-gray-600 flex-1">{src.source}</span>
                  <span className="text-xs font-semibold text-gray-700">
                    {src.visits.toLocaleString()}
                  </span>
                  <span className="text-xs text-gray-400 w-10 text-right">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Tables Row ── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Top Pages Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <SectionHeader
            title="Top Pages"
            subtitle="Most visited pages in the last 30 days"
          />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-semibold text-gray-400 pb-3 pr-4">Page URL</th>
                  <th className="text-right text-xs font-semibold text-gray-400 pb-3 px-3">Views</th>
                  <th className="text-right text-xs font-semibold text-gray-400 pb-3 px-3">Avg Time</th>
                  <th className="text-right text-xs font-semibold text-gray-400 pb-3 pl-3">Bounce</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {topPages.map((page, idx) => (
                  <tr key={page.url} className="hover:bg-amber-50/40 transition-colors">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <span
                          className="text-xs font-semibold w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{
                            backgroundColor: idx < 3 ? "#8D1B1C" : "#F3F4F6",
                            color: idx < 3 ? "#fff" : "#6B7280",
                          }}
                        >
                          {idx + 1}
                        </span>
                        <span className="text-gray-700 font-medium text-xs truncate max-w-[140px]">
                          {page.label}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right text-gray-700 font-semibold text-xs">
                      {page.views.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right text-gray-500 text-xs">{page.avgTime}</td>
                    <td className="py-3 pl-3 text-right">
                      <span
                        className="text-xs font-semibold px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor:
                            parseFloat(page.bounce) < 30
                              ? "#D1FAE5"
                              : parseFloat(page.bounce) < 45
                              ? "#FEF3C7"
                              : "#FEE2E2",
                          color:
                            parseFloat(page.bounce) < 30
                              ? "#065F46"
                              : parseFloat(page.bounce) < 45
                              ? "#92400E"
                              : "#991B1B",
                        }}
                      >
                        {page.bounce}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Products Viewed Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <SectionHeader
            title="Top Products Viewed"
            subtitle="Product pages with the highest visitor engagement"
          />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-semibold text-gray-400 pb-3 pr-4">Product</th>
                  <th className="text-right text-xs font-semibold text-gray-400 pb-3 px-3">Views</th>
                  <th className="text-right text-xs font-semibold text-gray-400 pb-3 px-3">Wishlist</th>
                  <th className="text-right text-xs font-semibold text-gray-400 pb-3 pl-3">Cart Adds</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {topProducts.map((product, idx) => (
                  <tr key={product.name} className="hover:bg-amber-50/40 transition-colors">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <span
                          className="text-xs font-semibold w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{
                            backgroundColor: idx < 3 ? "#E6B747" : "#F3F4F6",
                            color: idx < 3 ? "#2D0B0C" : "#6B7280",
                          }}
                        >
                          {idx + 1}
                        </span>
                        <span className="text-gray-700 font-medium text-xs truncate max-w-[160px]">
                          {product.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right text-gray-700 font-semibold text-xs">
                      {product.views.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <span className="text-xs text-rose-500 font-semibold">
                        ♥ {product.wishlist}
                      </span>
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <span
                        className="text-xs font-semibold px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: "#D1FAE5", color: "#065F46" }}
                      >
                        +{product.addedToCart}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Footer note */}
      <p className="text-center text-xs text-gray-400 mt-8">
        Data refreshes every 3 seconds · Last updated{" "}
        {new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
        })}{" "}
        IST
      </p>
    </div>
  );
};

export default AnalyticsPage;
