"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { api, getUser } from "@/lib/api";

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<any[]>([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  async function load() {
    if (!getUser()) return;
    try {
      const { data } = await api.get("/notifications");
      setItems(data.notifications || []);
      setUnread(data.unreadCount || 0);
    } catch {
      // silently ignore — notifications are non-critical
    }
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 45000);
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      clearInterval(interval);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  async function markAllRead() {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnread(0);
    api.patch("/notifications/read-all").catch(() => {});
  }

  if (!getUser()) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
        className="relative flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink/70 transition-colors hover:bg-ink/5 dark:border-white/15 dark:text-white/70 dark:hover:bg-white/10"
      >
        <Bell size={16} />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-line bg-white shadow-card dark:border-dark-line dark:bg-dark-surface">
          <div className="flex items-center justify-between border-b border-line px-4 py-3 dark:border-dark-line">
            <p className="text-sm font-semibold text-ink dark:text-white">Notifications</p>
            {unread > 0 && (
              <button onClick={markAllRead} className="text-xs font-medium text-primary hover:underline">
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {items.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-ink/45 dark:text-white/45">You're all caught up.</p>
            ) : (
              items.map((n) => (
                <Link
                  key={n.id}
                  href={n.link || "#"}
                  onClick={() => setOpen(false)}
                  className={`block border-b border-line/60 px-4 py-3 text-sm hover:bg-ink/5 dark:border-dark-line dark:hover:bg-white/5 ${
                    n.read ? "opacity-60" : ""
                  }`}
                >
                  <p className="font-medium text-ink dark:text-white">{n.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-ink/55 dark:text-white/55">{n.message}</p>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
