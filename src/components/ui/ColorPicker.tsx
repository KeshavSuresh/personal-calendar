"use client";

import { PRESET_COLORS } from "@/lib/utils/colorUtils";

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
}

export default function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {PRESET_COLORS.map((color) => (
        <button
          key={color}
          type="button"
          onClick={() => onChange(color)}
          className="w-7 h-7 rounded-full transition-transform hover:scale-110 focus:outline-none"
          style={{
            backgroundColor: color,
            boxShadow:
              value === color ? `0 0 0 2px white, 0 0 0 4px ${color}` : undefined,
          }}
          title={color}
        />
      ))}
    </div>
  );
}
