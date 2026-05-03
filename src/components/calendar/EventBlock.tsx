"use client";

import { useCalendar } from "@/context/CalendarContext";
import { hexToRgba } from "@/lib/utils/colorUtils";
import { getTopOffset, getEventHeight } from "@/lib/utils/timeGridUtils";
import type { LayoutEvent } from "@/types";
import { format, parseISO } from "date-fns";

interface EventBlockProps {
  event: LayoutEvent;
}

export default function EventBlock({ event }: EventBlockProps) {
  const { openEditModal } = useCalendar();
  const start = parseISO(event.start_time);
  const end = parseISO(event.end_time);

  const top = getTopOffset(start);
  const height = getEventHeight(start, end);
  const leftPct = (event.column / event.totalColumns) * 100;
  const widthPct = 100 / event.totalColumns;

  const bgColor = hexToRgba(event.calendar.color, 0.15);
  const borderColor = event.calendar.color;

  return (
    <div
      data-event="true"
      onClick={(e) => {
        e.stopPropagation();
        openEditModal(event);
      }}
      className="absolute cursor-pointer rounded-md overflow-hidden px-1.5 py-1 select-none hover:brightness-95 transition-[filter]"
      style={{
        top: `${top}px`,
        height: `${height}px`,
        left: `calc(${leftPct}% + 2px)`,
        width: `calc(${widthPct}% - 4px)`,
        backgroundColor: bgColor,
        borderLeft: `3px solid ${borderColor}`,
        color: borderColor,
        zIndex: 10,
      }}
    >
      <p className="text-xs font-semibold leading-tight truncate">{event.title}</p>
      {height > 36 && (
        <p className="text-xs opacity-70 leading-tight">
          {format(start, "h:mm a")} – {format(end, "h:mm a")}
        </p>
      )}
    </div>
  );
}
