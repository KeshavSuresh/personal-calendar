"use client";

import { useState } from "react";
import { format } from "date-fns";
import Modal from "@/components/ui/Modal";
import { useCalendar } from "@/context/CalendarContext";

function toDatetimeLocal(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function CreateEventModal() {
  const { modalPayload, closeCreateModal, createEvent, calendars } = useCalendar();

  const defaultCalendarId = calendars[0]?.id ?? "";
  const [title, setTitle] = useState("");
  const [calendarId, setCalendarId] = useState(defaultCalendarId);
  const [startVal, setStartVal] = useState(
    modalPayload ? toDatetimeLocal(modalPayload.startTime) : ""
  );
  const [endVal, setEndVal] = useState(
    modalPayload ? toDatetimeLocal(modalPayload.endTime) : ""
  );
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!modalPayload) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) { setError("Title is required"); return; }
    if (!calendarId) { setError("Select a calendar"); return; }
    const start = new Date(startVal);
    const end = new Date(endVal);
    if (end <= start) { setError("End time must be after start time"); return; }

    setSaving(true);
    try {
      await createEvent({
        title: title.trim(),
        calendar_id: calendarId,
        start_time: start.toISOString(),
        end_time: end.toISOString(),
        description: description.trim() || null,
      });
      closeCreateModal();
    } finally {
      setSaving(false);
    }
  }

  const selectedCal = calendars.find((c) => c.id === calendarId);

  return (
    <Modal
      title="New event"
      onClose={closeCreateModal}
      footer={
        <>
          <button
            type="button"
            onClick={closeCreateModal}
            className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            form="create-event-form"
            type="submit"
            disabled={saving}
            className="px-4 py-1.5 text-sm font-medium text-white rounded-lg transition-colors disabled:opacity-60"
            style={{ backgroundColor: selectedCal?.color ?? "#6366f1" }}
          >
            {saving ? "Saving…" : "Save event"}
          </button>
        </>
      }
    >
      <form id="create-event-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && <p className="text-sm text-red-500">{error}</p>}

        <div>
          <input
            autoFocus
            type="text"
            placeholder="Event title"
            value={title}
            onChange={(e) => { setTitle(e.target.value); setError(""); }}
            className="w-full text-base font-medium border-0 border-b-2 border-gray-200 focus:border-indigo-500 outline-none pb-1 placeholder-gray-300 transition-colors"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">Start</label>
            <input
              type="datetime-local"
              value={startVal}
              onChange={(e) => { setStartVal(e.target.value); setError(""); }}
              className="w-full text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">End</label>
            <input
              type="datetime-local"
              value={endVal}
              onChange={(e) => { setEndVal(e.target.value); setError(""); }}
              className="w-full text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-gray-500 block mb-1">Calendar</label>
          <select
            value={calendarId}
            onChange={(e) => setCalendarId(e.target.value)}
            className="w-full text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            {calendars.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-medium text-gray-500 block mb-1">
            Description <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            placeholder="Add a description…"
            className="w-full text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
          />
        </div>
      </form>
    </Modal>
  );
}
