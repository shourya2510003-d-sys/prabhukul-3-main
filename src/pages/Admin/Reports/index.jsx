import React, { useState } from "react";
import {
  Download,
  FileText,
  TrendingUp,
  Package,
  Star,
  Calendar,
} from "lucide-react";

// ─── Data ────────────────────────────────────────────────────────────────────

const salesByProduct = [
  { name: "Super Compound Hing", units: 1240, revenue: 8680, pct: 26.8 },
  { name: "Pure Kabuli Hing", units: 980, revenue: 7350, pct: 22.7 },
  { name: "Hingwastak Churna", units: 760, revenue: 5320, pct: 16.4 },
  { name: "Asafoetida Powder (50g)", units: 620, revenue: 3720, pct: 11.5 },
  { name: "Royal Blend Spice Mix", units: 540, revenue: 4320, pct: 13.3 },
  { name: "Heritage Turmeric Premium", units: 410, revenue: 3010, pct: 9.3 },
];

const monthlyPerformance = [
  { month: "April 2026", revenue: 27800, orders: 210, avg: 132 },
  { month: "May 2026", revenue: 29400, orders: 224, avg: 131 },
  { month: "June 2026", revenue: 31100, orders: 236, avg: 131 },
  { month: "July 2026", revenue: 30500, orders: 229, avg: 133 },
  { month: "August 2026", revenue: 33200, orders: 251, avg: 132 },
  { month: "September 2026", revenue: 32400, orders: 248, avg: 130 },
];

const trafficSources = [
  { source: "Organic Search", pct: 42, color: "#8D1B1C" },
  { source: "Direct", pct: 28, color: "#E6B747" },
  { source: "Social Media", pct: 18, color: "#2D0B0C" },
  { source: "Referral", pct: 8, color: "#b45309" },
  { source: "Email Campaigns", pct: 4, color: "#6b7280" },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function SummaryCard({ icon: Icon, label, value, sub, accent }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-[#FAF6F0] p-5 flex items-start gap-4 hover:shadow-md transition-shadow">
      <div
        className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center"
        style={{ backgroundColor: accent + "18" }}
      >
        <Icon size={22} style={{ color: accent }} />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
          {label}
        </p>
        <p className="text-2xl font-bold text-[#2D0B0C] leading-tight">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

function TableHeader({ cols }) {
  return (
    <thead>
      <tr className="border-b border-gray-100">
        {cols.map((col) => (
          <th
            key={col}
            className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider"
          >
            {col}
          </th>
        ))}
      </tr>
    </thead>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function Reports() {
  const today = new Date().toISOString().split("T")[0];
  const firstOfMonth = today.slice(0, 8) + "01";

  const [fromDate, setFromDate] = useState(firstOfMonth);
  const [toDate, setToDate] = useState(today);

  const handleGenerateReport = () => {
    alert(`Generating report from ${fromDate} to ${toDate}…`);
  };

  const handleExportCSV = () => {
    alert("Exporting report as CSV…");
  };

  const handleExportPDF = () => {
    alert("Exporting report as PDF…");
  };

  return (
    <div className="min-h-screen p-6 space-y-6" style={{ backgroundColor: "#FAF6F0" }}>

      {/* ── Page Header ─────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2D0B0C]">Reports &amp; Analytics</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Track performance, revenue, and customer insights
          </p>
        </div>

        {/* Date range + Generate */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-sm">
            <Calendar size={15} className="text-gray-400" />
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="text-sm text-[#2D0B0C] outline-none bg-transparent cursor-pointer"
            />
          </div>
          <span className="text-gray-400 text-sm font-medium">to</span>
          <div className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-sm">
            <Calendar size={15} className="text-gray-400" />
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="text-sm text-[#2D0B0C] outline-none bg-transparent cursor-pointer"
            />
          </div>
          <button
            onClick={handleGenerateReport}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white shadow-sm hover:opacity-90 transition-opacity"
            style={{ backgroundColor: "#8D1B1C" }}
          >
            <FileText size={15} />
            Generate Report
          </button>
        </div>
      </div>

      {/* ── Summary Cards ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <SummaryCard
          icon={TrendingUp}
          label="Monthly Revenue"
          value="₹32,400"
          sub="September 2026"
          accent="#8D1B1C"
        />
        <SummaryCard
          icon={Package}
          label="Orders This Month"
          value="248"
          sub="+8% vs last month"
          accent="#E6B747"
        />
        <SummaryCard
          icon={Star}
          label="Top Product"
          value="Super Compound Hing"
          sub="1,240 units sold"
          accent="#2D0B0C"
        />
        <SummaryCard
          icon={Star}
          label="Customer Satisfaction"
          value="4.8 / 5"
          sub="Based on 312 reviews"
          accent="#E6B747"
        />
      </div>

      {/* ── Tables Row ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Sales by Product */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-bold text-[#2D0B0C] text-base">Sales by Product</h2>
            <span className="text-xs text-gray-400">Sep 2026</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <TableHeader
                cols={["Product Name", "Units Sold", "Revenue", "% of Total"]}
              />
              <tbody>
                {salesByProduct.map((row, i) => (
                  <tr
                    key={i}
                    className="border-b border-gray-50 hover:bg-[#FAF6F0] transition-colors"
                  >
                    <td className="py-3 px-4 font-medium text-[#2D0B0C] max-w-[180px]">
                      {row.name}
                    </td>
                    <td className="py-3 px-4 text-gray-600">
                      {row.units.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-gray-800 font-semibold">
                      ₹{row.revenue.toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-100 rounded-full h-1.5 max-w-[60px]">
                          <div
                            className="h-1.5 rounded-full"
                            style={{
                              width: `${row.pct}%`,
                              backgroundColor: "#8D1B1C",
                            }}
                          />
                        </div>
                        <span className="text-gray-500 text-xs">{row.pct}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Monthly Performance */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-bold text-[#2D0B0C] text-base">Monthly Performance</h2>
            <span className="text-xs text-gray-400">Last 6 months</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <TableHeader
                cols={["Month", "Revenue", "Orders", "Avg Order Value"]}
              />
              <tbody>
                {monthlyPerformance.map((row, i) => (
                  <tr
                    key={i}
                    className="border-b border-gray-50 hover:bg-[#FAF6F0] transition-colors"
                  >
                    <td className="py-3 px-4 font-medium text-[#2D0B0C]">
                      {row.month}
                    </td>
                    <td className="py-3 px-4 font-semibold text-gray-800">
                      ₹{row.revenue.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-gray-600">{row.orders}</td>
                    <td className="py-3 px-4">
                      <span
                        className="inline-block px-2 py-0.5 rounded-lg text-xs font-semibold"
                        style={{ backgroundColor: "#E6B74722", color: "#92620a" }}
                      >
                        ₹{row.avg}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ── Traffic Sources + Export ──────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Traffic Source Bar Chart */}
        <div className="xl:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-[#2D0B0C] text-base">Traffic Sources</h2>
            <span className="text-xs text-gray-400">This month</span>
          </div>
          <div className="space-y-4">
            {trafficSources.map((t, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-sm text-gray-600 w-36 flex-shrink-0">
                  {t.source}
                </span>
                <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                  <div
                    className="h-3 rounded-full transition-all duration-700"
                    style={{ width: `${t.pct}%`, backgroundColor: t.color }}
                  />
                </div>
                <span className="text-sm font-semibold text-gray-700 w-9 text-right">
                  {t.pct}%
                </span>
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="mt-5 pt-4 border-t border-gray-100 flex flex-wrap gap-3">
            {trafficSources.map((t, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: t.color }}
                />
                <span className="text-xs text-gray-500">{t.source}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Export Panel */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col">
          <h2 className="font-bold text-[#2D0B0C] text-base mb-1">Export Report</h2>
          <p className="text-xs text-gray-400 mb-6">
            Download a copy of this report in your preferred format.
          </p>

          <div className="flex-1 flex flex-col gap-3">
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-3 w-full px-4 py-3.5 rounded-xl border-2 border-dashed text-sm font-semibold transition-all hover:shadow-md"
              style={{
                borderColor: "#8D1B1C",
                color: "#8D1B1C",
                backgroundColor: "#8D1B1C08",
              }}
            >
              <Download size={18} />
              Export as CSV
              <span className="ml-auto text-xs font-normal text-gray-400">
                Spreadsheet
              </span>
            </button>

            <button
              onClick={handleExportPDF}
              className="flex items-center gap-3 w-full px-4 py-3.5 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90 hover:shadow-md"
              style={{ backgroundColor: "#8D1B1C" }}
            >
              <FileText size={18} />
              Export as PDF
              <span className="ml-auto text-xs font-normal opacity-70">
                Document
              </span>
            </button>
          </div>

          {/* Quick Stats */}
          <div
            className="mt-6 rounded-xl p-4 space-y-2"
            style={{ backgroundColor: "#FAF6F0" }}
          >
            <p className="text-xs font-semibold text-[#2D0B0C] uppercase tracking-wider mb-2">
              Quick Stats
            </p>
            {[
              { label: "Total Revenue", val: "₹1,84,400" },
              { label: "Total Orders", val: "1,398" },
              { label: "Avg Monthly Rev.", val: "₹30,733" },
            ].map((s) => (
              <div key={s.label} className="flex justify-between text-xs">
                <span className="text-gray-500">{s.label}</span>
                <span className="font-semibold text-[#2D0B0C]">{s.val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
