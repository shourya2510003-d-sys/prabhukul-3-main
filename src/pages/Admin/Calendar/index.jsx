import React, { useState, useEffect, useMemo } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────
const STORAGE_KEY = "pk_calendar";

const EVENT_TYPES = {
  Blog: {
    label: "Blog",
    color: "#16a34a",
    dot: "bg-green-500",
  },
  Product: {
    label: "Product",
    color: "#8D1B1C",
    dot: "bg-[#8D1B1C]",
  },
  Social: {
    label: "Social",
    color: "#E6B747",
    dot: "bg-[#E6B747]",
  },
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function toISO(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function loadEvents() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveEvents(events) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
}

function generateId() {
  return `ev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

// ─── EventPill ────────────────────────────────────────────────────────────────
function EventPill({ event, onDelete }) {
  const cfg = EVENT_TYPES[event.type] || EVENT_TYPES.Blog;
  return (
    <div
      className="flex items-center justify-between gap-1 rounded px-1 py-0.5 text-[10px] font-semibold text-white truncate group"
      style={{ backgroundColor: cfg.color }}
    >
      <span className="truncate">{event.title}</span>
      <button
        onClick={(e) => { e.stopPropagation(); onDelete(event.id); }}
        className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 hover:text-red-200"
        title="Delete event"
      >
        ×
      </button>
    </div>
  );
}

// ─── AddEventModal ────────────────────────────────────────────────────────────
function AddEventModal({ defaultDate, onSave, onClose }) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(defaultDate || toISO(new Date()));
  const [type, setType] = useState("Blog");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) { setError("Title is required."); return; }
    if (!date) { setError("Date is required."); return; }
    onSave({ id: generateId(), title: title.trim(), date, type });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        <div
          className="flex items-center justify-between px-6 py-4 border-b border-gray-100"
          style={{ background: "linear-gradient(135deg,#2D0B0C,#8D1B1C)" }}
        >
          <h2 className="text-white font-bold text-lg">Schedule New Content</h2>
          <button onClick={onClose} className="text-white/70 hover:text-white text-2xl leading-none">&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>
          )}

          <div className="space-y-1">
            <label className="block text-sm font-semibold text-gray-700">Content Title</label>
            <input
              autoFocus
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Turmeric Benefits Blog Post"
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#8D1B1C]/30 focus:border-[#8D1B1C]"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-semibold text-gray-700">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#8D1B1C]/30 focus:border-[#8D1B1C]"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-semibold text-gray-700">Content Type</label>
            <div className="flex gap-3">
              {Object.keys(EVENT_TYPES).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`flex-1 py-2 rounded-xl border-2 text-sm font-semibold transition-all ${
                    type === t
                      ? "text-white border-transparent shadow-md"
                      : "bg-white text-gray-500 border-gray-200 hover:border-gray-300"
                  }`}
                  style={type === t ? { backgroundColor: EVENT_TYPES[t].color, borderColor: EVENT_TYPES[t].color } : {}}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl text-white text-sm font-bold transition hover:opacity-90 shadow"
              style={{ background: "linear-gradient(135deg,#8D1B1C,#c0392b)" }}
            >
              Add to Calendar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function ContentCalendar() {
  const today = useMemo(() => new Date(), []);
  const todayISO = useMemo(() => toISO(today), [today]);

  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [events, setEvents] = useState(loadEvents);
  const [showModal, setShowModal] = useState(false);
  const [modalDate, setModalDate] = useState(null);

  useEffect(() => { saveEvents(events); }, [events]);

  const { cells, monthLabel } = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return { cells, monthLabel: `${MONTHS[month]} ${year}` };
  }, [year, month]);

  const eventsByDate = useMemo(() => {
    const map = {};
    events.forEach((ev) => {
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    });
    return map;
  }, [events]);

  const upcomingEvents = useMemo(() => {
    return [...events]
      .filter((ev) => ev.date >= todayISO)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 5);
  }, [events, todayISO]);

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear((y) => y - 1); }
    else setMonth((m) => m - 1);
  }
  function nextMonth() {
    if (month === 11) { setMonth(0); setYear((y) => y + 1); }
    else setMonth((m) => m + 1);
  }
  function goToday() {
    setYear(today.getFullYear());
    setMonth(today.getMonth());
  }

  function handleDayClick(day) {
    if (!day) return;
    const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    setModalDate(iso);
    setShowModal(true);
  }

  function handleSave(ev) {
    setEvents((prev) => [...prev, ev]);
    setShowModal(false);
  }

  function handleDelete(id) {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  }

  function formatDisplayDate(iso) {
    if (!iso) return "";
    const [y, m, d] = iso.split("-");
    return `${parseInt(d)} ${MONTHS[parseInt(m) - 1]} ${y}`;
  }

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: "#FAF6F0" }}>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-[#2D0B0C]">Content Calendar</h1>
        <p className="text-sm text-gray-500 mt-1">Plan and schedule your blogs, products &amp; social media posts.</p>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mb-6">
        {Object.entries(EVENT_TYPES).map(([key, cfg]) => (
          <span key={key} className="flex items-center gap-1.5 bg-white rounded-full px-3 py-1 text-xs font-semibold shadow-sm border border-gray-100">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cfg.color }}></span>
            {cfg.label}
          </span>
        ))}
        <span className="flex items-center gap-1.5 bg-white rounded-full px-3 py-1 text-xs font-semibold shadow-sm border border-gray-100">
          <span className="w-2.5 h-2.5 rounded-full bg-[#8D1B1C] ring-2 ring-[#E6B747]"></span>
          Today
        </span>
      </div>

      <div className="flex flex-col xl:flex-row gap-6">
        {/* Calendar Panel */}
        <div className="flex-1 bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100">
          {/* Month nav */}
          <div
            className="flex items-center justify-between px-6 py-4 border-b border-gray-100"
            style={{ background: "linear-gradient(135deg,#2D0B0C,#8D1B1C)" }}
          >
            <button
              onClick={prevMonth}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/25 text-white transition text-lg font-bold"
            >
              ‹
            </button>
            <div className="flex flex-col items-center">
              <span className="text-white font-bold text-lg">{monthLabel}</span>
              <button
                onClick={goToday}
                className="text-[#E6B747] text-xs hover:underline mt-0.5 font-medium"
              >
                Go to Today
              </button>
            </div>
            <button
              onClick={nextMonth}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/25 text-white transition text-lg font-bold"
            >
              ›
            </button>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 border-b border-gray-100">
            {WEEKDAYS.map((d) => (
              <div key={d} className="py-2 text-center text-xs font-bold text-gray-400 tracking-wider">
                {d}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7">
            {cells.map((day, idx) => {
              const iso = day
                ? `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
                : null;
              const isToday = iso === todayISO;
              const dayEvents = iso ? (eventsByDate[iso] || []) : [];

              return (
                <div
                  key={idx}
                  onClick={() => handleDayClick(day)}
                  className={`min-h-[90px] p-1.5 border-b border-r border-gray-100 relative group transition-colors ${
                    day
                      ? "cursor-pointer hover:bg-[#FAF6F0]"
                      : "bg-gray-50/50 cursor-default"
                  }`}
                >
                  {day && (
                    <>
                      <div
                        className={`w-7 h-7 flex items-center justify-center rounded-full text-sm font-semibold mb-1 transition-colors ${
                          isToday
                            ? "text-white shadow"
                            : "text-gray-700 group-hover:text-[#8D1B1C]"
                        }`}
                        style={isToday ? { backgroundColor: "#8D1B1C" } : {}}
                      >
                        {day}
                      </div>
                      <div className="space-y-0.5">
                        {dayEvents.slice(0, 3).map((ev) => (
                          <EventPill key={ev.id} event={ev} onDelete={handleDelete} />
                        ))}
                        {dayEvents.length > 3 && (
                          <div className="text-[10px] text-gray-400 font-medium pl-1">
                            +{dayEvents.length - 3} more
                          </div>
                        )}
                      </div>
                      <div className="absolute bottom-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-[10px] text-[#8D1B1C] font-bold">+ Add</span>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar */}
        <div className="xl:w-80 flex flex-col gap-5">
          {/* Quick Add */}
          <button
            onClick={() => { setModalDate(todayISO); setShowModal(true); }}
            className="w-full py-3 rounded-2xl text-white font-bold text-sm shadow-lg hover:opacity-90 transition flex items-center justify-center gap-2"
            style={{ background: "linear-gradient(135deg,#8D1B1C,#c0392b)" }}
          >
            <span className="text-xl leading-none">+</span> Schedule New Content
          </button>

          {/* Upcoming Events */}
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
            <div
              className="px-5 py-4 border-b border-gray-100 flex items-center justify-between"
              style={{ background: "linear-gradient(135deg,#2D0B0C,#8D1B1C)" }}
            >
              <h2 className="text-white font-bold text-base">Upcoming Events</h2>
              <span className="text-[#2D0B0C] text-xs font-extrabold px-2 py-0.5 rounded-full" style={{ backgroundColor: "#E6B747" }}>
                {upcomingEvents.length}
              </span>
            </div>

            <div className="divide-y divide-gray-50">
              {upcomingEvents.length === 0 ? (
                <div className="py-10 text-center">
                  <div className="text-4xl mb-2">📅</div>
                  <p className="text-sm text-gray-400 font-medium">No upcoming events.</p>
                  <p className="text-xs text-gray-300 mt-1">Click any day to schedule content.</p>
                </div>
              ) : (
                upcomingEvents.map((ev) => {
                  const cfg = EVENT_TYPES[ev.type] || EVENT_TYPES.Blog;
                  const isTodayEv = ev.date === todayISO;
                  return (
                    <div key={ev.id} className="flex items-start gap-3 px-4 py-3 hover:bg-[#FAF6F0] transition-colors group">
                      <div
                        className="w-1 self-stretch rounded-full shrink-0 mt-0.5"
                        style={{ backgroundColor: cfg.color }}
                      ></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800 truncate">{ev.title}</p>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          <span className="text-xs text-gray-400">{formatDisplayDate(ev.date)}</span>
                          {isTodayEv && (
                            <span className="text-[10px] font-bold text-white px-1.5 py-0.5 rounded" style={{ backgroundColor: "#8D1B1C" }}>
                              TODAY
                            </span>
                          )}
                        </div>
                        <span
                          className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                          style={{ backgroundColor: cfg.color }}
                        >
                          {ev.type}
                        </span>
                      </div>
                      <button
                        onClick={() => handleDelete(ev.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 text-gray-300 hover:text-red-500 text-lg leading-none mt-0.5"
                        title="Delete event"
                      >
                        ×
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Monthly Stats */}
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5">
            <h3 className="text-sm font-bold text-[#2D0B0C] mb-3">This Month&apos;s Summary</h3>
            <div className="space-y-2">
              {Object.entries(EVENT_TYPES).map(([key, cfg]) => {
                const count = events.filter(
                  (ev) =>
                    ev.type === key &&
                    ev.date.startsWith(`${year}-${String(month + 1).padStart(2, "0")}`)
                ).length;
                return (
                  <div key={key} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cfg.color }}></span>
                      <span className="text-sm text-gray-600">{key}</span>
                    </div>
                    <span className="text-sm font-bold text-gray-800">{count} posts</span>
                  </div>
                );
              })}
              <div className="border-t border-gray-100 pt-2 mt-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#8D1B1C]">Total</span>
                <span className="text-sm font-extrabold text-[#8D1B1C]">
                  {events.filter((ev) =>
                    ev.date.startsWith(`${year}-${String(month + 1).padStart(2, "0")}`)
                  ).length} posts
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <AddEventModal
          defaultDate={modalDate}
          onSave={handleSave}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
