import { useCallback, useEffect, useMemo, useState } from 'react';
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
    if (messages.length === 0) {
      setIsLoading(true);
    }
    setError(null);

    try {
      const data = await apiRequest<MessageRecord[]>(`/messages?user_id=${encodeURIComponent(currentUserId)}`);
      // Merge new data with optimistic messages that may be present locally
      // so we don't lose in-progress optimistic updates.
      setMessages((previous) => {
        const optimistic = previous.filter((m) => m._id.startsWith('temp-'));
        // Replace non-optimistic messages with the server response
        return [...data, ...optimistic];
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
  }, [currentUserId, messages]);

  useEffect(() => {
    if (!currentUserId) {
      return;
    }

    void refresh();
    const intervalId = setInterval(() => {
      void refresh();
    }, 5000);

    return () => clearInterval(intervalId);
  }, [currentUserId, refresh]);

  const conversationIds = useMemo(
    () => Array.from(new Set(messages.map((message) => message.conversation_id).filter(Boolean as any))) as string[],
    [messages],
  );

  useEffect(() => {
    if (!selectedConversation && conversationIds.length > 0) {
      setSelectedConversation(conversationIds[0]);
    }
  }, [selectedConversation, conversationIds]);

  const thread = useMemo(
    () =>
      messages
        .filter((message) => message.conversation_id === (selectedConversation ?? conversationIds[0]))
        .sort((a, b) => Number(new Date(a.created_at ?? 0).getTime()) - Number(new Date(b.created_at ?? 0).getTime())),
    [messages, conversationIds, selectedConversation],
  );

  const sendMessage = useCallback(
    async (payload: { conversation_id: string; recipient_id: string; body: string }): Promise<boolean> => {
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
        const created = await apiRequest<MessageRecord>('/messages', {
          method: 'POST',
          body: JSON.stringify({
            conversation_id: payload.conversation_id,
            sender_id: currentUserId,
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
    selectedConversation,
    setSelectedConversation,
    thread,
    isLoading,
    error,
    sendMessage,
    refresh,
  };
}
