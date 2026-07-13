"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Bell, CheckCheck, X } from "lucide-react";
import { useNotificationStore } from "@/lib/notification-store";
import { useAuthStore } from "@/lib/auth-store";

function formatWhen(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return date.toLocaleDateString();
}

export default function NotificationPanel() {
  const user = useAuthStore((s) => s.user);
  const open = useNotificationStore((s) => s.open);
  const closePanel = useNotificationStore((s) => s.closePanel);
  const notifications = useNotificationStore((s) => s.notifications);
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const fetchNotifications = useNotificationStore((s) => s.fetchNotifications);
  const markRead = useNotificationStore((s) => s.markRead);
  const markAllRead = useNotificationStore((s) => s.markAllRead);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user, fetchNotifications]);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        closePanel();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open, closePanel]);

  if (!user || !open) return null;

  return (
    <div className="notification-panel" ref={panelRef}>
      <div className="notification-panel-head">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-gold" strokeWidth={1.5} />
          <h3>Notifications</h3>
          {unreadCount > 0 && <span className="notification-count">{unreadCount}</span>}
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button type="button" className="notification-mark-all" onClick={markAllRead}>
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </button>
          )}
          <button type="button" onClick={closePanel} aria-label="Close notifications">
            <X className="h-4 w-4 text-gold/60" />
          </button>
        </div>
      </div>

      <div className="notification-panel-body">
        {notifications.length === 0 ? (
          <p className="notification-empty">No notifications yet</p>
        ) : (
          <ul>
            {notifications.map((notification) => {
              const content = (
                <>
                  <p className="notification-title">{notification.title}</p>
                  {notification.body && (
                    <p className="notification-body">{notification.body}</p>
                  )}
                  <p className="notification-time">{formatWhen(notification.createdAt)}</p>
                </>
              );

              return (
                <li
                  key={notification.id}
                  className={notification.readAt ? "notification-item--read" : "notification-item--unread"}
                >
                  {notification.href ? (
                    <Link
                      href={notification.href}
                      className="notification-item"
                      onClick={() => {
                        if (!notification.readAt) markRead(notification.id);
                        closePanel();
                      }}
                    >
                      {content}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className="notification-item"
                      onClick={() => {
                        if (!notification.readAt) markRead(notification.id);
                      }}
                    >
                      {content}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
