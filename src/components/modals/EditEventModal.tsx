"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import { useCalendar } from "@/context/CalendarContext";
import { parseISO } from "date-fns";

function toDatetimeLocal(iso: string): string {
  const d = parseISO(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function EditEventModal() {
  const { editingEvent, closeEditModal, updateEvent, deleteEvent, calendars } =
    useCalendar();

  const ev = editingEvent;
  const [title, setTitle] = useState(ev?.title ?? "");
  const [calendarId, setCalendarId] = useState(ev?.calendar_id ?? "");
  const [startVal, setStartVal] = useState(ev ? toDatetimeLocal(ev.start_time) : "");
  const [endVal, setEndVal] = useState(ev ? toDatetimeLocal(ev.end_time) : "");
  const [description, setDescription] = useState(ev?.description ?? "");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  if (!ev) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) { setError("Title is required"); return; }
    const start = new Date(startVal);
    const end = new Date(endVal);
    if (end <= start) { setError("End time must be after start time"); return; }

    setSaving(true);
    try {
      await updateEvent(ev!.id, {
        title: title.trim(),
        calendar_id: calendarId,
        start_time: start.toISOString(),
        end_time: end.toISOString(),
        description: description.trim() || null,
      });
      closeEditModal();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this event?")) return;
    setDeleting(true);
    try {
      await deleteEvent(ev!.id);
      closeEditModal();
    } finally {
      setDeleting(false);
    }
  }

  const selectedCal = calendars.find((c) => c.id === calendarId);

  return (
    <Modal
      title="Edit event"
      onClose={closeEditModal}
      footer={
        <div className="flex items-center justify-between w-full">
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="px-3 py-1.5 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-60"
          >
            {deleting ? "Deleting…" : "Delete"}
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={closeEditModal}
              className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              form="edit-event-form"
              type="submit"
              disabled={saving}
              className="px-4 py-1.5 text-sm font-medium text-white rounded-lg transition-colors disabled:opacity-60"
              style={{ backgroundColor: selectedCal?.color ?? "#6366f1" }}
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      }
    >
      <form id="edit-event-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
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
