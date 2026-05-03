"use client";

import { useCalendar } from "@/context/CalendarContext";
import { getMonthGrid, isSameDayLocal, startOfDay } from "@/lib/utils/dateUtils";
import { hexToRgba } from "@/lib/utils/colorUtils";
import { parseISO, isToday, isSameMonth } from "date-fns";
import type { CalendarEvent } from "@/types";

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MAX_VISIBLE = 3;

export default function MonthView({
  filterCalendarId,
}: {
  filterCalendarId?: string;
}) {
  const { selectedDate, events, calendars, setSelectedDate, setActiveView, openCreateModal } =
    useCalendar();

  const grid = getMonthGrid(selectedDate);

  function getEventsForDay(day: Date): CalendarEvent[] {
    return events.filter((ev) => {
      const cal = calendars.find((c) => c.id === ev.calendar_id);
      if (!cal || !cal.is_visible) return false;
      if (filterCalendarId && ev.calendar_id !== filterCalendarId) return false;
      return isSameDayLocal(parseISO(ev.start_time), day);
    });
  }

  function handleDayClick(day: Date) {
    const now = new Date();
    const startTime = new Date(day);
    startTime.setHours(now.getHours(), 0, 0, 0);
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);
    openCreateModal({ date: day, startTime, endTime });
  }

  function navigateToDayView(day: Date) {
    setSelectedDate(day);
    setActiveView("day");
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-auto">
      {/* Day-of-week header */}
      <div className="grid grid-cols-7 border-b border-gray-200 bg-white shrink-0">
        {DAYS_OF_WEEK.map((d) => (
          <div key={d} className="py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wide">
            {d}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 flex-1 divide-x divide-y divide-gray-100">
        {grid.map((day) => {
          const dayEvents = getEventsForDay(day);
          const inMonth = isSameMonth(day, selectedDate);
          const today = isToday(day);
          const visible = dayEvents.slice(0, MAX_VISIBLE);
          const overflow = dayEvents.length - MAX_VISIBLE;

          return (
            <div
              key={day.toISOString()}
              className={`min-h-[120px] p-1.5 flex flex-col ${!inMonth ? "bg-gray-50" : "bg-white"} cursor-pointer hover:bg-gray-50 transition-colors`}
              onClick={() => handleDayClick(day)}
            >
              {/* Day number */}
              <div className="flex justify-center mb-1">
                <span
                  onClick={(e) => { e.stopPropagation(); navigateToDayView(day); }}
                  className={`text-sm font-semibold w-7 h-7 flex items-center justify-center rounded-full cursor-pointer hover:bg-indigo-100 ${
                    today
                      ? "bg-indigo-500 text-white hover:bg-indigo-600"
                      : inMonth
                      ? "text-gray-900"
                      : "text-gray-400"
                  }`}
                >
                  {day.getDate()}
                </span>
              </div>

              {/* Event chips */}
              <div className="flex flex-col gap-0.5">
                {visible.map((ev) => {
                  const cal = calendars.find((c) => c.id === ev.calendar_id);
                  if (!cal) return null;
                  return (
                    <div
                      key={ev.id}
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs px-1.5 py-0.5 rounded truncate font-medium leading-tight"
                      style={{
                        backgroundColor: hexToRgba(cal.color, 0.15),
                        color: cal.color,
                        borderLeft: `2px solid ${cal.color}`,
                      }}
                    >
                      {ev.title}
                    </div>
                  );
                })}
                {overflow > 0 && (
                  <button
                    className="text-xs text-gray-500 hover:text-gray-700 text-left px-1"
                    onClick={(e) => { e.stopPropagation(); navigateToDayView(day); }}
                  >
                    +{overflow} more
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
