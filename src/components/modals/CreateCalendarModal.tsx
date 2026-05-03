"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import ColorPicker from "@/components/ui/ColorPicker";
import { useCalendar } from "@/context/CalendarContext";
import { PRESET_COLORS } from "@/lib/utils/colorUtils";

export default function CreateCalendarModal() {
  const { setShowCreateCalendar, createCalendar } = useCalendar();
  const [name, setName] = useState("");
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) { setError("Name is required"); return; }
    setSaving(true);
    try {
      await createCalendar(name.trim(), color);
      setShowCreateCalendar(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title="New calendar"
      onClose={() => setShowCreateCalendar(false)}
      footer={
        <>
          <button
            type="button"
            onClick={() => setShowCreateCalendar(false)}
            className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            form="create-calendar-form"
            type="submit"
            disabled={saving}
            className="px-4 py-1.5 text-sm font-medium text-white rounded-lg transition-colors disabled:opacity-60"
            style={{ backgroundColor: color }}
          >
            {saving ? "Creating…" : "Create calendar"}
          </button>
        </>
      }
    >
      <form id="create-calendar-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && <p className="text-sm text-red-500">{error}</p>}
        <div>
          <label className="text-xs font-medium text-gray-500 block mb-1">Name</label>
          <input
            autoFocus
            type="text"
            placeholder="e.g. School"
            value={name}
            onChange={(e) => { setName(e.target.value); setError(""); }}
            className="w-full text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-gray-500 block mb-2">Color</label>
          <ColorPicker value={color} onChange={setColor} />
        </div>
      </form>
    </Modal>
  );
}
