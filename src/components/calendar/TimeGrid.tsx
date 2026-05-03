import { HOUR_HEIGHT, formatHourLabel } from "@/lib/utils/timeGridUtils";

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export default function TimeGrid() {
  return (
    <div className="w-14 shrink-0 relative select-none">
      {HOURS.map((hour) => (
        <div
          key={hour}
          className="flex items-start justify-end pr-2"
          style={{ height: `${HOUR_HEIGHT}px` }}
        >
          {hour !== 0 && (
            <span className="text-xs text-gray-400 -mt-2.5">
              {formatHourLabel(hour)}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
