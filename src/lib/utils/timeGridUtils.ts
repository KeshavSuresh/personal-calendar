export const HOUR_HEIGHT = 64; // px per hour

export function getTopOffset(time: Date): number {
  return (time.getHours() + time.getMinutes() / 60) * HOUR_HEIGHT;
}

export function getEventHeight(start: Date, end: Date): number {
  const durationHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
  return Math.max(durationHours * HOUR_HEIGHT, 20);
}

export function getTimeFromOffset(offsetY: number, dayStart: Date): Date {
  const totalMinutes = (offsetY / HOUR_HEIGHT) * 60;
  const snapped = Math.round(totalMinutes / 15) * 15;
  return new Date(dayStart.getTime() + snapped * 60 * 1000);
}

export function formatHourLabel(hour: number): string {
  if (hour === 0) return "12 AM";
  if (hour === 12) return "12 PM";
  return hour < 12 ? `${hour} AM` : `${hour - 12} PM`;
}
