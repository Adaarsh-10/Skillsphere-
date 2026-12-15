<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import type { ChatMessage } from '@skillsphere/shared';
  import AppShell from '../../lib/components/layout/AppShell.svelte';
  import Avatar from '../../lib/components/ui/Avatar.svelte';
  import Button from '../../lib/components/ui/Button.svelte';
  import Badge from '../../lib/components/ui/Badge.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { auth } from '../../lib/stores/auth.svelte';
  import { socketStore } from '../../lib/stores/socket.svelte';
  import { router } from '../../lib/stores/router.svelte';
  import { formatDateTime, formatRelativeTime } from '../../lib/utils/formatters';

  interface Props {
    conversationId?: string;
  }

  let { conversationId = '' }: Props = $props();
  let conversations = $state<any[]>([]);
  let activeId = $state('');
  $effect(() => {
    if (conversationId) activeId = conversationId;
  });
  let messages = $state<ChatMessage[]>([]);
  let draft = $state('');
  let search = $state('');
  let typingTimeout: ReturnType<typeof setTimeout> | null = null;
  let unsubscribeMsg: (() => void) | null = null;

  const activeConv = $derived(conversations.find((c) => c.id === activeId) ?? null);
  const filteredConvs = $derived(
    conversations.filter((c) =>
      (c.partner?.fullName ?? '').toLowerCase().includes(search.trim().toLowerCase())
    )
  );
  const isPartnerTyping = $derived((socketStore.typingMap[activeId] ?? []).some((id) => id !== auth.profile?.id));

  async function loadConversations() {
    conversations = await apiRequest('/conversations');
    if (!activeId && conversations.length > 0 && window.innerWidth >= 768) {
      await selectConversation(conversations[0].id);
    } else if (activeId) {
      await selectConversation(activeId);
    }
  }

  async function selectConversation(id: string) {
    if (activeId && activeId !== id) {
      socketStore.leaveConversation(activeId);
    }
    activeId = id;
    socketStore.joinConversation(id);
    messages = await apiRequest<ChatMessage[]>(`/conversations/${id}/messages`);
    conversations = conversations.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c));
  }

  onMount(async () => {
    await loadConversations();
    unsubscribeMsg = socketStore.onMessage((msg) => {
      if (msg.conversationId === activeId) {
        const exists = messages.some((m) => m.id === msg.id || (msg.clientTempId && m.clientTempId === msg.clientTempId));
        if (exists) {
          messages = messages.map((m) => (m.clientTempId && m.clientTempId === msg.clientTempId ? msg : m));
        } else {
          messages = [...messages, msg];
        }
      }
      conversations = conversations.map((c) =>
        c.id === msg.conversationId
          ? {
              ...c,
              lastMessage: { body: msg.body, createdAt: msg.createdAt },
              lastMessageAt: msg.createdAt,
              unreadCount: msg.conversationId === activeId ? 0 : (c.unreadCount ?? 0) + 1
            }
          : c
      );
    });
  });

  onDestroy(() => {
    unsubscribeMsg?.();
    if (activeId) socketStore.leaveConversation(activeId);
  });

  async function sendMessage(e: SubmitEvent) {
    e.preventDefault();
    if (!activeId || !draft.trim()) return;
    const text = draft.trim();
    draft = '';
    const tempId = crypto.randomUUID();

    messages = [
      ...messages,
      {
        id: tempId,
        clientTempId: tempId,
        conversationId: activeId,
        senderId: auth.profile?.id ?? '',
        body: text,
        attachmentPath: null,
        attachmentName: null,
        createdAt: new Date().toISOString()
      }
    ];

    if (socketStore.connected) {
      socketStore.sendMessage({ conversationId: activeId, body: text, clientTempId: tempId });
      socketStore.emitTyping(activeId, false);
    } else {
      const saved = await apiRequest<ChatMessage>(`/conversations/${activeId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ body: text, clientTempId: tempId })
      });
      messages = messages.map((m) => (m.clientTempId === tempId ? saved : m));
    }
  }

  function handleTyping() {
    if (!activeId) return;
    socketStore.emitTyping(activeId, true);
    if (typingTimeout) clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => socketStore.emitTyping(activeId, false), 1500);
  }
</script>

<AppShell title="Messages">
  <div class="bg-surface border border-border rounded-xl overflow-hidden shadow-sm grid grid-cols-1 md:grid-cols-12 h-[calc(100vh-12rem)] min-h-[540px]">
    <!-- Column 1: Conversation List -->
    <aside class="md:col-span-4 xl:col-span-3 border-r border-border flex flex-col {activeId ? 'hidden md:flex' : 'flex'}">
      <div class="p-4 border-b border-border flex flex-col gap-3">
        <div class="flex items-center justify-between">
          <h1 class="font-headline text-[18px] font-bold text-text-primary">Messages</h1>
          <Badge tone={socketStore.connected ? 'success' : 'neutral'}>
            {socketStore.connected ? 'Live' : 'Connecting'}
          </Badge>
        </div>
        <input
          type="search"
          bind:value={search}
          placeholder="Search conversations..."
          class="min-h-[38px] px-3 rounded-pill bg-surface-subtle border border-border text-[13px]"
        />
      </div>

      <div class="flex-1 overflow-y-auto divide-y divide-border">
        {#each filteredConvs as conv}
          <button
            type="button"
            onclick={() => selectConversation(conv.id)}
            class="w-full p-3.5 text-left flex items-center gap-3 hover:bg-surface-subtle transition-colors {activeId === conv.id ? 'bg-brand-primary-soft/60' : ''}"
          >
            <Avatar
              name={conv.partner?.fullName ?? 'Partner'}
              src={conv.partner?.avatarUrl}
              size="sm"
              online={conv.partner ? socketStore.onlineUserIds.has(conv.partner.id) : false}
            />
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[14px] font-bold text-text-primary truncate">{conv.partner?.fullName ?? 'Conversation'}</span>
                {#if conv.lastMessage}
                  <span class="text-[11px] text-text-muted tabular-nums">{formatRelativeTime(conv.lastMessage.createdAt)}</span>
                {/if}
              </div>
              <div class="flex items-center justify-between gap-2 mt-0.5">
                <span class="text-[12px] text-text-secondary truncate">{conv.lastMessage?.body ?? 'Start chatting'}</span>
                {#if conv.unreadCount > 0}
                  <span class="px-1.5 py-0.5 rounded-pill bg-brand-primary text-white text-[10px] font-bold tabular-nums">{conv.unreadCount}</span>
                {/if}
              </div>
            </div>
          </button>
        {:else}
          <p class="p-6 text-[13px] text-text-secondary text-center">No conversations yet. Message a partner from Find Partners!</p>
        {/each}
      </div>
    </aside>

    <!-- Column 2: Active Chat Thread -->
    <section class="md:col-span-8 xl:col-span-6 flex flex-col min-h-0 {!activeId ? 'hidden md:flex' : 'flex'}">
      {#if activeConv}
        <header class="px-5 py-3.5 border-b border-border flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <button
              type="button"
              onclick={() => (activeId = '')}
              class="md:hidden text-[13px] font-semibold text-brand-primary"
            >
              ← Back
            </button>
            <Avatar
              name={activeConv.partner?.fullName ?? 'Partner'}
              src={activeConv.partner?.avatarUrl}
              size="sm"
              online={activeConv.partner ? socketStore.onlineUserIds.has(activeConv.partner.id) : false}
            />
            <div>
              <h2 class="text-[15px] font-bold text-text-primary">{activeConv.partner?.fullName}</h2>
              <span class="text-[12px] text-text-muted">
                {isPartnerTyping ? 'Typing...' : activeConv.partner && socketStore.onlineUserIds.has(activeConv.partner.id) ? 'Online' : `@${activeConv.partner?.username ?? ''}`}
              </span>
            </div>
          </div>
          {#if activeConv.partner}
            <Button size="sm" variant="secondary" onclick={() => router.navigate(`/partners/${activeConv.partner.username}`)}>
              View Profile
            </Button>
          {/if}
        </header>

        <div class="flex-1 overflow-y-auto p-5 flex flex-col gap-3 bg-surface-subtle/50">
          {#each messages as msg (msg.id)}
            {@const mine = msg.senderId === auth.profile?.id}
            <div class="flex flex-col {mine ? 'items-end' : 'items-start'}">
              <div
                class="max-w-[78%] rounded-lg px-4 py-2.5 text-[14px] {mine ? 'bg-brand-primary text-white rounded-br-xs' : 'bg-surface border border-border text-text-primary rounded-bl-xs'}"
              >
                <p class="whitespace-pre-wrap">{msg.body}</p>
              </div>
              <span class="text-[11px] text-text-muted mt-1 tabular-nums">{formatDateTime(msg.createdAt)}</span>
            </div>
          {/each}
        </div>

        <form onsubmit={sendMessage} class="p-3.5 border-t border-border bg-surface flex items-center gap-2.5">
          <input
            type="text"
            bind:value={draft}
            oninput={handleTyping}
            placeholder="Write a message..."
            class="flex-1 min-h-[42px] px-4 rounded-pill bg-surface-subtle border border-border-strong text-[14px] focus:outline-none focus:border-brand-primary"
          />
          <Button type="submit" size="sm">
            <span class="material-symbols-outlined text-[18px]">send</span>
            Send
          </Button>
        </form>
      {:else}
        <div class="flex-1 flex flex-col items-center justify-center p-8 text-center text-text-secondary">
          <span class="material-symbols-outlined text-[40px] text-brand-primary mb-2">chat_bubble</span>
          <p class="font-semibold text-text-primary">Select a conversation</p>
          <p class="text-[13px] mt-1">Real-time Socket.io chat with your exchange partners and peers.</p>
        </div>
      {/if}
    </section>

    <!-- Column 3: Contact Context Panel -->
    <aside class="hidden xl:flex xl:col-span-3 border-l border-border p-5 flex-col gap-4 bg-surface">
      {#if activeConv?.partner}
        <div class="flex flex-col items-center text-center gap-2 pb-4 border-b border-border">
          <Avatar name={activeConv.partner.fullName} src={activeConv.partner.avatarUrl} size="lg" />
          <h3 class="font-headline text-[16px] font-bold text-text-primary">{activeConv.partner.fullName}</h3>
          <p class="text-[12px] text-text-secondary">{activeConv.partner.bio}</p>
        </div>
        <Button size="sm" variant="secondary" fullWidth onclick={() => router.navigate('/sessions')}>
          Schedule Exchange Session
        </Button>
      {:else}
        <p class="text-[13px] text-text-muted">Partner skill context and upcoming session details appear here.</p>
      {/if}
    </aside>
  </div>
</AppShell>
