import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiRequest, ApiError } from '../api/httpClient';

export const VALID_TYPES = [
  'new_application',
  'application_accepted',
  'application_rejected',
  'new_message',
  'payment_received',
  'job_posted',
  'review_received',
  'system',
] as const;

export type NotificationType = (typeof VALID_TYPES)[number];

export interface NotificationItem {
  _id: string;
  type: NotificationType | string;
  channel?: string;
  title?: string;
  message?: string;
  is_read?: boolean;
  user_id?: string;
  created_at?: string;
}

export function useNotifications(userId: string | null) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!userId) {
      setNotifications([]);
      setUnreadCount(0);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const [unreadResponse, listResponse] = await Promise.all([
        apiRequest<NotificationItem[]>(`/notifications?user_id=${encodeURIComponent(userId)}&is_read=false`),
        apiRequest<NotificationItem[]>(`/notifications?user_id=${encodeURIComponent(userId)}`),
      ]);

      setUnreadCount(unreadResponse.length);
      setNotifications(listResponse);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to load notifications.');
      }
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      await apiRequest<NotificationItem>(`/notifications/${notificationId}`, {
        method: 'PUT',
        body: JSON.stringify({ is_read: true }),
      });

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === notificationId
            ? { ...notification, is_read: true }
            : notification,
        ),
      );
      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to mark notification as read.');
      }
    }
  }, []);

  const sortedNotifications = useMemo(
    () => [...notifications].sort((a, b) => Number(b.created_at ? new Date(b.created_at).getTime() : 0) - Number(a.created_at ? new Date(a.created_at).getTime() : 0)),
    [notifications],
  );

  return {
    notifications: sortedNotifications,
    unreadCount,
    isLoading,
    error,
    markAsRead,
    refresh,
  };
}
