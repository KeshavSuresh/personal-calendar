export type ViewMode = "day" | "week" | "month";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface Calendar {
  id: string;
  user_id: string;
  name: string;
  color: string;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface CalendarEvent {
  id: string;
  user_id: string;
  calendar_id: string;
  title: string;
  start_time: string;
  end_time: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface CalendarEventWithCalendar extends CalendarEvent {
  calendar: Calendar;
}

export interface LayoutEvent extends CalendarEventWithCalendar {
  column: number;
  totalColumns: number;
}

export interface TimeSlotPayload {
  date: Date;
  startTime: Date;
  endTime: Date;
}
