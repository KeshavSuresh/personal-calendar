"use client";

import { useCalendar } from "@/context/CalendarContext";
import DayView from "./DayView";
import WeekView from "./WeekView";
import MonthView from "./MonthView";

export default function CalendarView({
  filterCalendarId,
}: {
  filterCalendarId?: string;
}) {
  const { activeView } = useCalendar();

  if (activeView === "day") return <DayView filterCalendarId={filterCalendarId} />;
  if (activeView === "week") return <WeekView filterCalendarId={filterCalendarId} />;
  return <MonthView filterCalendarId={filterCalendarId} />;
}
