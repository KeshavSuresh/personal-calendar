import CalendarView from "@/components/calendar/CalendarView";

export default async function SingleCalendarPage({
  params,
}: {
  params: Promise<{ calendarId: string }>;
}) {
  const { calendarId } = await params;
  return <CalendarView filterCalendarId={calendarId} />;
}
