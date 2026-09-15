import { useNotifications, VALID_TYPES } from '../hooks/useNotifications';
import { useOnboarding } from '../hooks/useOnboarding';

const typeMeta: Record<string, { label: string; icon: string }> = {
  new_application: { label: 'New application', icon: '✦' },
  application_accepted: { label: 'Accepted', icon: '✓' },
  application_rejected: { label: 'Rejected', icon: '×' },
  new_message: { label: 'Message', icon: '✉' },
  payment_received: { label: 'Payment', icon: '₨' },
  job_posted: { label: 'Job posted', icon: '•' },
  review_received: { label: 'Review', icon: '☆' },
  system: { label: 'System', icon: '⚙' },
};

export default function Notifications() {
  const { onboarding } = useOnboarding();
  const mongoId = onboarding?.mongo_id || null;
  const { notifications, unreadCount, isLoading, error, markAsRead } = useNotifications(mongoId);
  const validTypes = new Set<string>(VALID_TYPES);

  return (
    <div className="min-h-screen bg-black px-4 py-10 text-white">
      <div className="mx-auto max-w-3xl space-y-4">
        <header className="flex items-center justify-between rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-2xl">
          <div>
            <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.28em] text-lime-300">Alerts</p>
            <h1 className="text-3xl font-semibold text-white">Notifications</h1>
          </div>
          <span className="rounded-full border border-lime-300/30 bg-lime-400/10 px-3 py-1 text-sm font-medium text-lime-300">
            {unreadCount} unread
          </span>
        </header>

        {error ? (
          <div className="rounded-[1.5rem] border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">{error}</div>
        ) : null}

        {isLoading ? (
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 text-sm text-white/60 backdrop-blur-2xl">
            Loading notifications…
          </div>
        ) : notifications.length === 0 ? (
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 text-sm text-white/60 backdrop-blur-2xl">
            You have no notifications yet.
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notification) => {
              const normalizedType = typeof notification.type === 'string' ? notification.type : 'system';
              const meta = validTypes.has(normalizedType)
                ? typeMeta[normalizedType] ?? { label: 'Notification', icon: '•' }
                : { label: 'Notification', icon: '•' };
              const isUnread = !notification.is_read;

              return (
                <button
                  key={notification._id}
                  type="button"
                  onClick={() => markAsRead(notification._id)}
                  className={`w-full rounded-[1.75rem] border p-4 text-left transition ${
                    isUnread
                      ? 'border-lime-300/30 bg-lime-400/10'
                      : 'border-white/10 bg-white/[0.04]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-black/20 text-base text-lime-300">
                      {meta.icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-4">
                        <p className="text-sm font-medium text-white">{meta.label}</p>
                        {isUnread ? (
                          <span className="rounded-full bg-lime-300 px-2 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-black">
                            New
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-sm text-white/70">{notification.message ?? notification.title ?? 'You have a new update.'}</p>
                      <div className="mt-2 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-white/45">
                        <span>{notification.channel ?? 'in_app'}</span>
                        <span>{notification.created_at ? new Date(notification.created_at).toLocaleDateString() : 'Today'}</span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
