This file documents the minimal usage examples for the new HustleMatch components and their corresponding hooks.

1) HomeDashboard
- Hook: src/hooks/useDashboard.ts
- Component: src/pages/HomeDashboard.tsx
- Usage:
  - The component is a full page; simply mount it inside your app shell. It internally calls useDashboard() to fetch jobs and applications for the current user.
  - Example: <HomeDashboard />

2) FindAHustle
- Hook: src/hooks/useJobSearch.ts
- Component: src/pages/FindAHustle.tsx
- Hook usage example:
  import { useJobSearch } from '../hooks/useJobSearch';
  const { jobs, query, setQuery, remoteOnly, setRemoteOnly, isLoading, error } = useJobSearch();
- Mounting:
  <FindAHustle />

3) ApplyForJob
- Hook: src/hooks/useApplyForJob.ts
- Component: src/pages/ApplyForJob.tsx
- Hook usage example:
  import { useApplyForJob } from '../hooks/useApplyForJob';
  const { isSubmitting, error, fieldErrors, submit } = useApplyForJob();
- Mounting:
  <ApplyForJob initialJobId="job_123" jobTitle="Example job" />

4) Notifications
- Hook: src/hooks/useNotifications.ts
- Component: src/pages/Notifications.tsx
- Hook usage example:
  import { useNotifications } from '../hooks/useNotifications';
  const { notifications, unreadCount, isLoading, markAsRead } = useNotifications('<mongo_user_id>');
- Mounting:
  <Notifications />

5) Messages
- Hook: src/hooks/useMessages.ts
- Component: src/pages/Messages.tsx
- Hook usage example:
  import { useMessages } from '../hooks/useMessages';
  const { messages, conversationIds, thread, sendMessage } = useMessages('<mongo_user_id>');
- Mounting:
  <Messages />

6) Payment
- Hook: src/hooks/usePayment.ts
- Component: src/pages/Payment.tsx
- Hook usage example:
  import { usePayment } from '../hooks/usePayment';
  const { isSubmitting, error, lastTransaction, submit } = usePayment();
- Mounting:
  <Payment />

Notes:
- All hooks use apiRequest() which automatically attaches an ID token from Firebase Auth. Ensure the frontend user is signed in before using protected hooks.
- The pages assume the backend routes described in the sprint plan exist and adhere to the documented shapes (jobs, applications, messages, notifications, transactions).
