"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCalendar } from "@/context/CalendarContext";
import { createClient } from "@/lib/supabase/client";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { calendars, updateCalendar, setShowCreateCalendar, setActiveCalendarId } =
    useCalendar();

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  const isMaster = pathname === "/calendar";

  return (
    <aside className="w-56 shrink-0 flex flex-col bg-gray-50 border-r border-gray-200 h-full">
      {/* Logo */}
      <div className="px-4 py-4 flex items-center gap-2 border-b border-gray-200">
        <div className="w-7 h-7 rounded-lg bg-indigo-500 flex items-center justify-center">
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <span className="text-sm font-semibold text-gray-900">My Calendar</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 overflow-y-auto">
        {/* All calendars */}
        <Link
          href="/calendar"
          onClick={() => setActiveCalendarId(null)}
          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors mb-1 ${
            isMaster
              ? "bg-indigo-50 text-indigo-700"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-gray-400" />
          All Calendars
        </Link>

        {/* Per-calendar tabs */}
        <div className="mt-3 mb-1 px-3">
          <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
            Calendars
          </span>
        </div>
        {calendars.map((cal) => {
          const isActive = pathname === `/calendar/${cal.id}`;
          return (
            <div key={cal.id} className="flex items-center group">
              <Link
                href={`/calendar/${cal.id}`}
                onClick={() => setActiveCalendarId(cal.id)}
                className={`flex-1 flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? "font-medium"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
                style={isActive ? { color: cal.color, backgroundColor: `${cal.color}15` } : {}}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: cal.color }}
                />
                <span className="truncate">{cal.name}</span>
              </Link>
              {/* Visibility toggle */}
              <button
                onClick={() =>
                  updateCalendar(cal.id, { is_visible: !cal.is_visible })
                }
                className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 mr-1 rounded text-gray-400 hover:text-gray-600"
                title={cal.is_visible ? "Hide" : "Show"}
              >
                {cal.is_visible ? (
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                ) : (
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                )}
              </button>
            </div>
          );
        })}

        {/* Add calendar */}
        <button
          onClick={() => setShowCreateCalendar(true)}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-100 transition-colors mt-1"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New calendar
        </button>
      </nav>

      {/* Sign out */}
      <div className="px-2 py-3 border-t border-gray-200">
        <button
          onClick={signOut}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-100 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Sign out
        </button>
      </div>
    </aside>
  );
}
