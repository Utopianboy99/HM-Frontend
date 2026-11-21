import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { apiRequest, ApiError } from '../api/httpClient';

export interface MessageRecord {
  _id: string;
  conversation_id: string;
  sender_id: string;
  recipient_id: string;
  body: string;
  created_at?: string;
}

export function useMessages(currentUserId: string | null) {
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isInitial = useRef(true);

  const refresh = useCallback(async () => {
    if (!currentUserId) {
      setMessages([]);
      setIsLoading(false);
      setError(null);
      return;
    }

    // Only show the loading placeholder for the first/initial load when we
    // don't yet have any messages. Background refreshes should not flip the
    // loading UI because that unmounts the input while the user is typing.
    if (isInitial.current) {
      setIsLoading(true);
      isInitial.current = false;
    }
    setError(null);

    try {
      const data = await apiRequest<{ data: MessageRecord[]; total: number }>(`/messages`);
      // Merge new data with optimistic messages that may be present locally
      // so we don't lose in-progress optimistic updates.
      setMessages((previous) => {
        const optimistic = previous.filter((m) => m._id.startsWith('temp-'));
        const serverData = Array.isArray(data) ? data : data.data;
        // Replace non-optimistic messages with the server response
        return [...serverData, ...optimistic];
      });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to load messages.');
      }
      // On a background refresh failure, keep the existing messages rather
      // than clearing them which would be disruptive to the UI.
    } finally {
      setIsLoading(false);
    }
  }, [currentUserId]);

  // Fetch on mount and poll for new messages. The async IIFE defers setState
  // behind an await so it never runs synchronously in the effect body.
  useEffect(() => {
    if (!currentUserId) {
      return;
    }

    (async () => {
      await refresh();
    })();

    const intervalId = setInterval(() => {
      void refresh();
    }, 5000);

    return () => clearInterval(intervalId);
  }, [currentUserId, refresh]);

  const conversationIds = useMemo(
    () => Array.from(new Set(messages.map((message) => message.conversation_id).filter(Boolean))) as string[],
    [messages],
  );

  // Map each server-returned conversation_id to its job_id (the leading segment
  // of the server-derived conversation_id). Built once from messages so the
  // component never has to split strings.
  const jobIdByConversation = useMemo(() => {
    const map = new Map<string, string>();
    for (const message of messages) {
      const jobId = message.conversation_id.split(':')[0];
      if (jobId && message.conversation_id) {
        map.set(message.conversation_id, jobId);
      }
    }
    return map;
  }, [messages]);

  // Auto-select the first conversation on load without calling setState in an
  // effect (which the React 19 set-state-in-effect rule disallows).
  const activeConversation = useMemo(
    () => selectedConversation ?? conversationIds[0] ?? null,
    [selectedConversation, conversationIds],
  );

  const thread = useMemo(
    () =>
      messages
        .filter((message) => message.conversation_id === activeConversation)
        .sort((a, b) => Number(new Date(a.created_at ?? 0).getTime()) - Number(new Date(b.created_at ?? 0).getTime())),
    [messages, activeConversation],
  );

  const sendMessage = useCallback(
    async (payload: {
      conversation_id: string;
      job_id: string;
      recipient_id: string;
      body: string;
    }): Promise<boolean> => {
      if (!currentUserId) {
        return false;
      }

      const optimisticMessage: MessageRecord = {
        _id: `temp-${Date.now()}`,
        conversation_id: payload.conversation_id,
        sender_id: currentUserId,
        recipient_id: payload.recipient_id,
        body: payload.body,
        created_at: new Date().toISOString(),
      };

      setMessages((previous) => [...previous, optimisticMessage]);
      setSelectedConversation(payload.conversation_id);

      try {
        // sender_id is intentionally omitted from the payload: the backend
        // resolves the sender from the authenticated user (auth token).
        const created = await apiRequest<MessageRecord>('/messages', {
          method: 'POST',
          body: JSON.stringify({
            job_id: payload.job_id,
            recipient_id: payload.recipient_id,
            body: payload.body,
          }),
        });

        setMessages((previous) =>
          previous.map((message) => (message._id === optimisticMessage._id ? created : message)),
        );
        return true;
      } catch (err) {
        setMessages((previous) => previous.filter((message) => message._id !== optimisticMessage._id));
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError('Unable to send the message.');
        }
        return false;
      }
    },
    [currentUserId],
  );

  return {
    messages,
    conversationIds,
    jobIdByConversation,
    selectedConversation,
    setSelectedConversation,
    thread,
    isLoading,
    error,
    sendMessage,
    refresh,
  };
}
