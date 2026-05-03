"use client";

import { useCalendar } from "@/context/CalendarContext";
import {
  format,
  addDays,
  subDays,
  addWeeks,
  subWeeks,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
} from "date-fns";
import type { ViewMode } from "@/types";

const VIEWS: { id: ViewMode; label: string }[] = [
  { id: "day", label: "Day" },
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
];

export default function TopBar() {
  const { activeView, setActiveView, selectedDate, setSelectedDate } =
    useCalendar();

  function navigate(dir: 1 | -1) {
    if (activeView === "day") {
      setSelectedDate(dir === 1 ? addDays(selectedDate, 1) : subDays(selectedDate, 1));
    } else if (activeView === "week") {
      setSelectedDate(dir === 1 ? addWeeks(selectedDate, 1) : subWeeks(selectedDate, 1));
    } else {
      setSelectedDate(dir === 1 ? addMonths(selectedDate, 1) : subMonths(selectedDate, 1));
    }
  }

  function getLabel(): string {
    if (activeView === "day") return format(selectedDate, "MMMM d, yyyy");
    if (activeView === "week") {
      const start = startOfWeek(selectedDate, { weekStartsOn: 0 });
      const end = endOfWeek(selectedDate, { weekStartsOn: 0 });
      if (start.getMonth() === end.getMonth())
        return `${format(start, "MMM d")} – ${format(end, "d, yyyy")}`;
      return `${format(start, "MMM d")} – ${format(end, "MMM d, yyyy")}`;
    }
    return format(selectedDate, "MMMM yyyy");
  }

  return (
    <header className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 bg-white shrink-0">
      {/* Today */}
      <button
        onClick={() => setSelectedDate(new Date())}
        className="px-3 py-1.5 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
      >
        Today
      </button>

      {/* Prev / Next */}
      <div className="flex items-center">
        <button
          onClick={() => navigate(-1)}
          className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <button
          onClick={() => navigate(1)}
          className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Date label */}
      <span className="text-base font-semibold text-gray-900 min-w-[200px]">
        {getLabel()}
      </span>

      {/* Spacer */}
      <div className="flex-1" />

      {/* View switcher */}
      <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            onClick={() => setActiveView(v.id)}
            className={`px-3 py-1.5 text-sm font-medium transition-colors ${
              activeView === v.id
                ? "bg-indigo-500 text-white"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>
    </header>
  );
}
