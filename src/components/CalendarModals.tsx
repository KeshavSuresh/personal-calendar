"use client";

import { useCalendar } from "@/context/CalendarContext";
import CreateEventModal from "@/components/modals/CreateEventModal";
import EditEventModal from "@/components/modals/EditEventModal";
import CreateCalendarModal from "@/components/modals/CreateCalendarModal";

export default function CalendarModals() {
  const { modalPayload, editingEvent, showCreateCalendar } = useCalendar();
  return (
    <>
      {modalPayload && <CreateEventModal />}
      {editingEvent && <EditEventModal />}
      {showCreateCalendar && <CreateCalendarModal />}
    </>
  );
}
