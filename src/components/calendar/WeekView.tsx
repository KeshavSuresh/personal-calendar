"use client";

import { useRef, useEffect, useCallback } from "react";
import { useCalendar } from "@/context/CalendarContext";
import TimeGrid from "./TimeGrid";
import EventBlock from "./EventBlock";
import { computeLayout } from "./EventOverlapLayout";
import { HOUR_HEIGHT, getTimeFromOffset } from "@/lib/utils/timeGridUtils";
import { isSameDayLocal, startOfDay, getWeekDays } from "@/lib/utils/dateUtils";
import { parseISO, isToday, format } from "date-fns";
import type { CalendarEventWithCalendar } from "@/types";

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export default function WeekView({
  filterCalendarId,
}: {
  filterCalendarId?: string;
}) {
  const { selectedDate, events, calendars, openCreateModal } = useCalendar();
  const scrollRef = useRef<HTMLDivElement>(null);
  const weekDays = getWeekDays(selectedDate);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 7 * HOUR_HEIGHT;
    }
  }, []);

  const getEventsForDay = useCallback(
    (day: Date): CalendarEventWithCalendar[] =>
      events
        .filter((ev) => {
          const cal = calendars.find((c) => c.id === ev.calendar_id);
          if (!cal || !cal.is_visible) return false;
          if (filterCalendarId && ev.calendar_id !== filterCalendarId) return false;
          return isSameDayLocal(parseISO(ev.start_time), day);
        })
        .map((ev) => ({
          ...ev,
          calendar: calendars.find((c) => c.id === ev.calendar_id)!,
        })),
    [events, calendars, filterCalendarId]
  );

  const handleDayClick = useCallback(
    (day: Date) => (e: React.MouseEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest("[data-event]")) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const scrollTop = scrollRef.current?.scrollTop ?? 0;
      const offsetY = e.clientY - rect.top + scrollTop;
      const dayStart = startOfDay(day);
      const startTime = getTimeFromOffset(offsetY, dayStart);
      const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);
      openCreateModal({ date: day, startTime, endTime });
    },
    [openCreateModal]
  );

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Day headers */}
      <div className="flex border-b border-gray-200 bg-white shrink-0">
        <div className="w-14 shrink-0" />
        {weekDays.map((day) => {
          const today = isToday(day);
          return (
            <div key={day.toISOString()} className="flex-1 py-2 text-center">
              <p className={`text-xs font-medium uppercase tracking-wide ${today ? "text-indigo-600" : "text-gray-500"}`}>
                {format(day, "EEE")}
              </p>
              <div className="flex justify-center">
                <span className={`text-lg font-bold leading-none mt-0.5 w-8 h-8 flex items-center justify-center rounded-full ${today ? "bg-indigo-500 text-white" : "text-gray-900"}`}>
                  {day.getDate()}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Scrollable grid */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="flex relative" style={{ height: `${HOUR_HEIGHT * 24}px` }}>
          <TimeGrid />

          {weekDays.map((day) => {
            const dayEvents = getEventsForDay(day);
            const laidOut = computeLayout(dayEvents);
            const today = isToday(day);
            return (
              <div
                key={day.toISOString()}
                className="flex-1 relative border-l border-gray-100 cursor-pointer"
                onClick={handleDayClick(day)}
              >
                {/* Hour lines */}
                {HOURS.map((h) => (
                  <div
                    key={h}
                    className="absolute left-0 right-0 border-t border-gray-100"
                    style={{ top: `${h * HOUR_HEIGHT}px` }}
                  />
                ))}

                {today && <CurrentTimeLine />}

                {laidOut.map((ev) => (
                  <EventBlock key={ev.id} event={ev} />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CurrentTimeLine() {
  const now = new Date();
  const top = (now.getHours() + now.getMinutes() / 60) * HOUR_HEIGHT;
  return (
    <div
      className="absolute left-0 right-0 flex items-center z-20 pointer-events-none"
      style={{ top: `${top}px` }}
    >
      <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 -ml-1.5" />
      <div className="flex-1 h-px bg-indigo-500" />
    </div>
  );
}
