<script lang="ts">
  import { onMount } from 'svelte';
  import AppShell from '../../lib/components/layout/AppShell.svelte';
  import SurfaceCard from '../../lib/components/ui/SurfaceCard.svelte';
  import Badge from '../../lib/components/ui/Badge.svelte';
  import Avatar from '../../lib/components/ui/Avatar.svelte';
  import Button from '../../lib/components/ui/Button.svelte';
  import Tabs from '../../lib/components/ui/Tabs.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { toast } from '../../lib/stores/toast.svelte';
  import { formatDateTime, formatRelativeTime } from '../../lib/utils/formatters';

  interface Props {
    slug: string;
  }

  let { slug }: Props = $props();
  let comm = $state<any>(null);
  let tab = $state<'discussions' | 'resources' | 'events'>('discussions');
  let postTitle = $state('');
  let postBody = $state('');
  let resourceUrl = $state('');
  let commentDrafts = $state<Record<string, string>>({});

  async function loadDetails() {
    comm = await apiRequest(`/communities/${encodeURIComponent(slug)}`);
  }

  onMount(loadDetails);

  async function submitPost(e: SubmitEvent) {
    e.preventDefault();
    if (!comm || !postBody.trim()) return;
    try {
      await apiRequest(`/communities/${comm.id}/posts`, {
        method: 'POST',
        body: JSON.stringify({
          title: postTitle,
          body: postBody,
          postType: tab === 'resources' ? 'resource' : 'discussion',
          resourceUrl: resourceUrl.trim() || null
        })
      });
      postTitle = '';
      postBody = '';
      resourceUrl = '';
      toast.push('Posted to community!', 'success');
      await loadDetails();
    } catch (err: any) {
      toast.push(err?.message || 'Join this community to post', 'warning');
    }
  }

  async function toggleLike(postId: string) {
    await apiRequest(`/communities/posts/${postId}/like`, { method: 'POST' });
    await loadDetails();
  }

  async function addComment(postId: string) {
    const body = commentDrafts[postId]?.trim();
    if (!body) return;
    await apiRequest(`/communities/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ body })
    });
    commentDrafts = { ...commentDrafts, [postId]: '' };
    await loadDetails();
  }

  async function toggleRsvp(eventId: string) {
    await apiRequest(`/communities/events/${eventId}/rsvp`, { method: 'POST' });
    toast.push('Workshop RSVP updated', 'success');
    await loadDetails();
  }

  async function toggleMembership() {
    if (!comm) return;
    if (comm.isMember) {
      await apiRequest(`/communities/${comm.id}/leave`, { method: 'DELETE' });
      toast.push('Left community', 'info');
    } else {
      await apiRequest(`/communities/${comm.id}/join`, { method: 'POST' });
      toast.push('Joined community!', 'success');
    }
    await loadDetails();
  }
</script>

<AppShell title={comm?.name ?? 'Community'}>
  {#if comm}
    <div class="flex flex-col gap-6">
      <!-- Cover Header -->
      <section class="aurora-dark text-white rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div class="flex flex-col gap-2">
          <div class="flex items-center gap-2">
            <Badge tone="purple">{comm.category}</Badge>
            <Badge tone="neutral">{comm.visibility.replace('_', '-')}</Badge>
          </div>
          <h1 class="font-headline text-[26px] sm:text-[32px] font-bold">{comm.name}</h1>
          <p class="text-[14px] text-white/80 max-w-2xl">{comm.description}</p>
          <span class="text-[12px] text-white/70 tabular-nums">
            Owner: {comm.owner.fullName} · {comm.memberCount} members
          </span>
        </div>

        <Button variant={comm.isMember ? 'secondary' : 'primary'} onclick={toggleMembership}>
          {comm.isMember ? 'Joined ✓ (Leave)' : 'Join Community'}
        </Button>
      </section>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div class="lg:col-span-8 flex flex-col gap-5">
          <Tabs
            tabs={[
              { id: 'discussions', label: 'Discussions' },
              { id: 'resources', label: 'Shared Resources' },
              { id: 'events', label: 'Events & Workshops', count: comm.events.length }
            ]}
            active={tab}
            onchange={(id) => (tab = id as typeof tab)}
          />

          {#if tab === 'discussions' || tab === 'resources'}
            {#if comm.isMember}
              <SurfaceCard>
                <form onsubmit={submitPost} class="flex flex-col gap-3">
                  <input
                    type="text"
                    bind:value={postTitle}
                    placeholder={tab === 'resources' ? 'Resource title...' : 'Discussion topic...'}
                    class="min-h-[40px] px-3.5 rounded-sm bg-surface-subtle border border-border-strong text-[14px]"
                  />
                  {#if tab === 'resources'}
                    <input
                      type="url"
                      bind:value={resourceUrl}
                      placeholder="https://..."
                      class="min-h-[40px] px-3.5 rounded-sm bg-surface-subtle border border-border-strong text-[14px]"
                    />
                  {/if}
                  <textarea
                    rows="3"
                    bind:value={postBody}
                    placeholder="Share insights, code snippets, or questions with the group..."
                    class="w-full rounded-sm bg-surface-subtle border border-border-strong p-3 text-[14px]"
                  ></textarea>
                  <div class="flex justify-end">
                    <Button size="sm" type="submit">Post</Button>
                  </div>
                </form>
              </SurfaceCard>
            {/if}

            {#each comm.posts.filter((p: any) => (tab === 'resources' ? p.postType === 'resource' : p.postType === 'discussion')) as post}
              <SurfaceCard className="flex flex-col gap-3">
                <div class="flex items-center gap-3">
                  <Avatar name={post.author.fullName} src={post.author.avatarUrl} size="sm" />
                  <div>
                    <p class="text-[14px] font-bold text-text-primary">{post.author.fullName}</p>
                    <span class="text-[12px] text-text-muted">{formatRelativeTime(post.createdAt)}</span>
                  </div>
                </div>
                {#if post.title}
                  <h3 class="font-headline text-[17px] font-bold text-text-primary">{post.title}</h3>
                {/if}
                <p class="text-[14px] text-text-secondary whitespace-pre-line">{post.body}</p>
                {#if post.resourceUrl}
                  <a href={post.resourceUrl} target="_blank" rel="noreferrer" class="text-[13px] font-semibold text-brand-primary hover:underline">
                    {post.resourceUrl} ↗
                  </a>
                {/if}

                <div class="flex items-center gap-4 pt-2 border-t border-border text-[13px]">
                  <button
                    type="button"
                    onclick={() => toggleLike(post.id)}
                    class="inline-flex items-center gap-1 font-semibold {post.isLiked ? 'text-brand-primary' : 'text-text-secondary'}"
                  >
                    <span class="material-symbols-outlined text-[18px]">thumb_up</span>
                    <span class="tabular-nums">{post.likeCount}</span>
                  </button>
                  <span class="text-text-muted tabular-nums">{post.commentCount} comments</span>
                </div>

                {#if post.comments.length > 0}
                  <div class="flex flex-col gap-2 pl-4 border-l-2 border-border">
                    {#each post.comments as c}
                      <div class="text-[13px]">
                        <strong class="text-text-primary">{c.authorName}:</strong>
                        <span class="text-text-secondary ml-1">{c.body}</span>
                      </div>
                    {/each}
                  </div>
                {/if}

                {#if comm.isMember}
                  <div class="flex gap-2">
                    <input
                      type="text"
                      bind:value={commentDrafts[post.id]}
                      placeholder="Write a reply..."
                      class="flex-1 min-h-[38px] px-3 rounded-sm bg-surface-subtle border border-border text-[13px]"
                    />
                    <Button size="sm" variant="secondary" onclick={() => addComment(post.id)}>Reply</Button>
                  </div>
                {/if}
              </SurfaceCard>
            {/each}
          {:else}
            {#each comm.events as ev}
              <SurfaceCard className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 class="font-headline text-[17px] font-bold text-text-primary">{ev.title}</h3>
                  <p class="text-[13px] text-text-secondary mt-1">{ev.description}</p>
                  <p class="text-[12px] text-brand-primary font-semibold mt-2 tabular-nums">
                    {formatDateTime(ev.starts_at)} · {ev.duration_minutes}m · {ev.rsvp_count} attending
                  </p>
                </div>
                <Button size="sm" variant={ev.isRsvped ? 'secondary' : 'primary'} onclick={() => toggleRsvp(ev.id)}>
                  {ev.isRsvped ? 'Going ✓' : 'RSVP'}
                </Button>
              </SurfaceCard>
            {/each}
          {/if}
        </div>

        <aside class="lg:col-span-4 flex flex-col gap-5">
          <SurfaceCard className="flex flex-col gap-3">
            <h2 class="font-headline text-[16px] font-bold text-text-primary">Community Rules</h2>
            <p class="text-[13px] text-text-secondary whitespace-pre-line">{comm.rulesMarkdown || 'Be respectful and constructive.'}</p>
          </SurfaceCard>

          <SurfaceCard className="flex flex-col gap-3">
            <h2 class="font-headline text-[16px] font-bold text-text-primary">Members ({comm.members.length})</h2>
            <div class="flex flex-col gap-2.5">
              {#each comm.members.slice(0, 8) as m}
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2.5 min-w-0">
                    <Avatar name={m.fullName} src={m.avatarUrl} size="xs" />
                    <span class="text-[13px] font-semibold text-text-primary truncate">{m.fullName}</span>
                  </div>
                  <Badge tone={m.role === 'owner' ? 'purple' : 'neutral'}>{m.role}</Badge>
                </div>
              {/each}
            </div>
          </SurfaceCard>
        </aside>
      </div>
    </div>
  {/if}
</AppShell>
