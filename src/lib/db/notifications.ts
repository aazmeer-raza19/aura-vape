import { prisma } from "@/lib/prisma";

export interface UserNotification {
  id: string;
  type: string;
  title: string;
  body: string | null;
  href: string | null;
  readAt: string | null;
  createdAt: string;
}

function mapNotification(notification: {
  id: string;
  type: string;
  title: string;
  body: string | null;
  href: string | null;
  readAt: Date | null;
  createdAt: Date;
}): UserNotification {
  return {
    id: notification.id,
    type: notification.type,
    title: notification.title,
    body: notification.body,
    href: notification.href,
    readAt: notification.readAt?.toISOString() ?? null,
    createdAt: notification.createdAt.toISOString(),
  };
}

export async function createUserNotification(
  userId: string,
  data: {
    type: string;
    title: string;
    body?: string;
    href?: string;
  },
) {
  return prisma.notification.create({
    data: {
      userId,
      type: data.type,
      title: data.title,
      body: data.body,
      href: data.href,
    },
  });
}

export async function getUserNotifications(userId: string, limit = 30) {
  const notifications = await prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return notifications.map(mapNotification);
}

export async function getUnreadNotificationCount(userId: string) {
  return prisma.notification.count({
    where: { userId, readAt: null },
  });
}

export async function markNotificationRead(userId: string, notificationId: string) {
  return prisma.notification.updateMany({
    where: { id: notificationId, userId },
    data: { readAt: new Date() },
  });
}

export async function markAllNotificationsRead(userId: string) {
  return prisma.notification.updateMany({
    where: { userId, readAt: null },
    data: { readAt: new Date() },
  });
}

export async function notifyOrderUpdate(
  userId: string,
  orderNumber: string,
  title: string,
  body: string,
  href = "/account?tab=orders",
) {
  return createUserNotification(userId, {
    type: "ORDER_UPDATE",
    title,
    body,
    href,
  });
}
