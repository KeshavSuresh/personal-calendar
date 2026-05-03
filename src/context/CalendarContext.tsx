"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { createClient } from "@/lib/supabase/client";
import type {
  Calendar,
  CalendarEvent,
  ViewMode,
  TimeSlotPayload,
} from "@/types";
import { subDays, addDays } from "date-fns";

interface CalendarContextValue {
  calendars: Calendar[];
  events: CalendarEvent[];
  activeView: ViewMode;
  selectedDate: Date;
  activeCalendarId: string | null;
  modalPayload: TimeSlotPayload | null;
  editingEvent: CalendarEvent | null;
  showCreateCalendar: boolean;
  loading: boolean;

  setActiveView: (v: ViewMode) => void;
  setSelectedDate: (d: Date) => void;
  setActiveCalendarId: (id: string | null) => void;
  openCreateModal: (payload: TimeSlotPayload) => void;
  closeCreateModal: () => void;
  openEditModal: (event: CalendarEvent) => void;
  closeEditModal: () => void;
  setShowCreateCalendar: (v: boolean) => void;

  createCalendar: (name: string, color: string) => Promise<void>;
  updateCalendar: (id: string, patch: Partial<Calendar>) => Promise<void>;
  deleteCalendar: (id: string) => Promise<void>;

  createEvent: (
    payload: Omit<CalendarEvent, "id" | "user_id" | "created_at" | "updated_at">
  ) => Promise<void>;
  updateEvent: (id: string, patch: Partial<CalendarEvent>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
}

const CalendarContext = createContext<CalendarContextValue | null>(null);

export function CalendarProvider({ children }: { children: ReactNode }) {
  const supabase = createClient();

  const [calendars, setCalendars] = useState<Calendar[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [activeView, setActiveView] = useState<ViewMode>("week");
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [activeCalendarId, setActiveCalendarId] = useState<string | null>(null);
  const [modalPayload, setModalPayload] = useState<TimeSlotPayload | null>(null);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [showCreateCalendar, setShowCreateCalendar] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }

    const [{ data: cals }, { data: evts }] = await Promise.all([
      supabase
        .from("calendars")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at"),
      supabase
        .from("events")
        .select("*")
        .eq("user_id", user.id)
        .gte("start_time", subDays(new Date(), 90).toISOString())
        .lte("start_time", addDays(new Date(), 90).toISOString()),
    ]);

    setCalendars(cals ?? []);
    setEvents(evts ?? []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // ── Calendar mutations ──────────────────────────────────────────────────────

  const createCalendar = async (name: string, color: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from("calendars")
      .insert({ user_id: user.id, name, color })
      .select()
      .single();
    if (data) setCalendars((prev) => [...prev, data]);
  };

  const updateCalendar = async (id: string, patch: Partial<Calendar>) => {
    const { data } = await supabase
      .from("calendars")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();
    if (data)
      setCalendars((prev) => prev.map((c) => (c.id === id ? data : c)));
  };

  const deleteCalendar = async (id: string) => {
    await supabase.from("calendars").delete().eq("id", id);
    setCalendars((prev) => prev.filter((c) => c.id !== id));
    setEvents((prev) => prev.filter((e) => e.calendar_id !== id));
  };

  // ── Event mutations ─────────────────────────────────────────────────────────

  const createEvent = async (
    payload: Omit<CalendarEvent, "id" | "user_id" | "created_at" | "updated_at">
  ) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from("events")
      .insert({ ...payload, user_id: user.id })
      .select()
      .single();
    if (data) setEvents((prev) => [...prev, data]);
  };

  const updateEvent = async (id: string, patch: Partial<CalendarEvent>) => {
    const { data } = await supabase
      .from("events")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();
    if (data) setEvents((prev) => prev.map((e) => (e.id === id ? data : e)));
  };

  const deleteEvent = async (id: string) => {
    await supabase.from("events").delete().eq("id", id);
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  // ── Modal helpers ───────────────────────────────────────────────────────────

  const openCreateModal = (payload: TimeSlotPayload) => setModalPayload(payload);
  const closeCreateModal = () => setModalPayload(null);
  const openEditModal = (event: CalendarEvent) => setEditingEvent(event);
  const closeEditModal = () => setEditingEvent(null);

  return (
    <CalendarContext.Provider
      value={{
        calendars,
        events,
        activeView,
        selectedDate,
        activeCalendarId,
        modalPayload,
        editingEvent,
        showCreateCalendar,
        loading,
        setActiveView,
        setSelectedDate,
        setActiveCalendarId,
        openCreateModal,
        closeCreateModal,
        openEditModal,
        closeEditModal,
        setShowCreateCalendar,
        createCalendar,
        updateCalendar,
        deleteCalendar,
        createEvent,
        updateEvent,
        deleteEvent,
      }}
    >
      {children}
    </CalendarContext.Provider>
  );
}

export function useCalendar(): CalendarContextValue {
  const ctx = useContext(CalendarContext);
  if (!ctx) throw new Error("useCalendar must be used inside CalendarProvider");
  return ctx;
}
