import { useMemo, useState, type FormEvent } from 'react';
import { useMessages } from '../hooks/useMessages';
import { useAuth } from '../hooks/useAuth';

export default function Messages() {
  const { onboarding } = useAuth();
  const mongoId = onboarding?.mongo_id || null;
  const { conversationIds, selectedConversation, setSelectedConversation, thread, isLoading, error, sendMessage } = useMessages(mongoId);
  const [draft, setDraft] = useState('');

  // The other participant(s) in the current thread: anyone who is not the
  // current user. Derived from the thread so we never hardcode a user.
  const otherParticipants = useMemo(() => {
    const ids = new Set<string>();
    for (const message of thread) {
      if (message.sender_id !== mongoId) ids.add(message.sender_id);
      if (message.recipient_id !== mongoId) ids.add(message.recipient_id);
    }
    return Array.from(ids);
  }, [thread, mongoId]);

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedConversation || !draft.trim()) {
      return;
    }

    const recipient = otherParticipants[0] || null;
    if (!recipient) {
      return;
    }
    await sendMessage({
      conversation_id: selectedConversation,
      recipient_id: recipient,
      body: draft.trim(),
    });
    setDraft('');
  };

  return (
    <div className="min-h-screen bg-black px-4 py-10 text-white">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] backdrop-blur-2xl">
        <div className="grid min-h-[720px] md:grid-cols-[320px_1fr]">
          <aside className="border-b border-white/10 p-4 md:border-b-0 md:border-r">
            <div className="mb-4 flex items-center justify-between">
              <h1 className="text-xl font-semibold text-white">Messages</h1>
              <span className="text-xs uppercase tracking-[0.2em] text-lime-300">{conversationIds.length}</span>
            </div>

            {conversationIds.length === 0 ? (
              <p className="text-sm text-white/55">No conversations yet.</p>
            ) : (
              <div className="space-y-2">
                {conversationIds.map((conversationId) => (
                  <button
                    key={conversationId}
                    type="button"
                    onClick={() => setSelectedConversation(conversationId)}
                    className={`w-full rounded-[1.5rem] border p-3 text-left transition ${
                      conversationId === selectedConversation
                        ? 'border-lime-300/40 bg-lime-400/10'
                        : 'border-white/10 bg-black/20'
                    }`}
                  >
                    <p className="text-sm font-medium text-white">Conversation #{String(conversationId).slice(-4)}</p>
                    <p className="mt-1 text-xs text-white/45">{thread.filter((message) => message.conversation_id === conversationId).length} messages</p>
                  </button>
                ))}
              </div>
            )}
          </aside>

          <main className="flex min-h-[560px] flex-col">
            {error ? <div className="border-b border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</div> : null}

            {isLoading ? (
              <div className="flex flex-1 items-center justify-center p-6 text-sm text-white/55">Loading thread…</div>
            ) : !selectedConversation ? (
              <div className="flex flex-1 items-center justify-center p-6 text-sm text-white/55">Select a conversation to continue.</div>
            ) : (
              <>
                <div className="border-b border-white/10 p-4">
                  <h2 className="text-lg font-semibold text-white">Conversation #{selectedConversation.slice(-4)}</h2>
                </div>

                <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
                  {thread.length === 0 ? (
                    <p className="text-sm text-white/55">No messages in this thread yet.</p>
                  ) : (
                    thread.map((message) => {
                      const isMine = message.sender_id === mongoId;

                      return (
                        <div key={message._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                          <div
                            className={`max-w-[75%] rounded-[1.5rem] px-3 py-2 text-sm ${
                              isMine
                                ? 'bg-lime-300 text-black'
                                : 'border border-white/10 bg-black/30 text-white'
                            }`}
                          >
                            {message.body}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <form onSubmit={handleSend} className="border-t border-white/10 p-4">
                  <div className="flex gap-3">
                    <input
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      placeholder="Type a message..."
                      className="w-full rounded-full border border-white/10 bg-black/30 px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none focus:border-lime-300/60"
                    />
                    <button
                      type="submit"
                      className="rounded-full bg-lime-300 px-5 py-3 text-sm font-semibold text-black transition hover:bg-lime-400"
                    >
                      Send
                    </button>
                  </div>
                </form>
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
