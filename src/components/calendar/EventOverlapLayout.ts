import type { CalendarEventWithCalendar, LayoutEvent } from "@/types";

export function computeLayout(
  events: CalendarEventWithCalendar[]
): LayoutEvent[] {
  if (!events.length) return [];

  const sorted = [...events].sort(
    (a, b) =>
      new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
  );

  // Build clusters of overlapping events
  const clusters: CalendarEventWithCalendar[][] = [];
  let current: CalendarEventWithCalendar[] = [];

  for (const ev of sorted) {
    if (
      current.length === 0 ||
      new Date(ev.start_time) <
        new Date(Math.max(...current.map((e) => new Date(e.end_time).getTime())))
    ) {
      current.push(ev);
    } else {
      clusters.push(current);
      current = [ev];
    }
  }
  if (current.length) clusters.push(current);

  const result: LayoutEvent[] = [];

  for (const cluster of clusters) {
    // Greedy column assignment
    const columns: Date[] = []; // tracks end_time of last event in each column

    const assigned = cluster.map((ev) => {
      const start = new Date(ev.start_time);
      let col = columns.findIndex((endTime) => endTime <= start);
      if (col === -1) {
        col = columns.length;
        columns.push(new Date(ev.end_time));
      } else {
        columns[col] = new Date(ev.end_time);
      }
      return { ev, col };
    });

    const totalColumns = columns.length;
    for (const { ev, col } of assigned) {
      result.push({ ...ev, column: col, totalColumns });
    }
  }

  return result;
}
