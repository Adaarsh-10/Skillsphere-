<script lang="ts">
  import { onMount } from 'svelte';
  import AppShell from '../../lib/components/layout/AppShell.svelte';
  import SurfaceCard from '../../lib/components/ui/SurfaceCard.svelte';
  import Button from '../../lib/components/ui/Button.svelte';
  import Badge from '../../lib/components/ui/Badge.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { router } from '../../lib/stores/router.svelte';
  import { toast } from '../../lib/stores/toast.svelte';
  import { formatCurrency } from '../../lib/utils/formatters';

  interface Props {
    courseId: string;
  }

  let { courseId }: Props = $props();
  let course = $state<any>(null);
  let paymentMethod = $state('card_gateway');
  let status = $state<'idle' | 'processing' | 'success' | 'failed'>('idle');
  let transaction = $state<any>(null);
  let errorMsg = $state('');

  onMount(async () => {
    const all = await apiRequest<any[]>('/courses');
    course = all.find((c) => c.id === courseId) ?? null;
  });

  async function submitCheckout(simulateOutcome: 'succeeded' | 'failed' = 'succeeded') {
    status = 'processing';
    errorMsg = '';
    try {
      const res = await apiRequest<{ transaction: any }>('/payments/checkout', {
        method: 'POST',
        body: JSON.stringify({ courseId, paymentMethod, simulateOutcome })
      });
      transaction = res.transaction;
      status = 'success';
      toast.push('Payment confirmed!', 'success');
    } catch (err: any) {
      status = 'failed';
      errorMsg = err?.message || 'Payment declined';
    }
  }
</script>

<AppShell title="Academy Checkout">
  <div class="max-w-4xl mx-auto">
    {#if status === 'success' && transaction}
      <SurfaceCard padding="lg" className="text-center flex flex-col items-center gap-4">
        <div class="w-14 h-14 rounded-full bg-semantic-success-soft text-semantic-success flex items-center justify-center">
          <span class="material-symbols-outlined text-[32px]">check_circle</span>
        </div>
        <h1 class="font-headline text-[24px] font-bold text-text-primary">Payment Confirmed!</h1>
        <p class="text-[14px] text-text-secondary">
          Reference: <strong class="tabular-nums text-text-primary">{transaction.gateway_reference}</strong>
        </p>
        <Button onclick={() => router.navigate(course ? `/academy/learn/${course.slug}` : '/my-learning')}>
          Start Learning Now
        </Button>
      </SurfaceCard>
    {:else if course}
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <SurfaceCard padding="lg" className="lg:col-span-7 flex flex-col gap-5">
          <h1 class="font-headline text-[22px] font-bold text-text-primary">Checkout & Payment</h1>
          <p class="text-[13px] text-text-secondary">
            Payments are processed via tokenized gateway references. Raw card numbers are never stored.
          </p>

          {#if status === 'failed'}
            <div class="p-3.5 rounded-md bg-semantic-danger-soft text-semantic-danger-ink text-[13px] font-medium">
              {errorMsg}
            </div>
          {/if}

          <div class="flex flex-col gap-3">
            {#each [
              { id: 'card_gateway', label: 'Credit / Debit Card (Tokenized Gateway)', icon: 'credit_card' },
              { id: 'upi_instant', label: 'Instant Bank / UPI Transfer', icon: 'account_balance' },
              { id: 'wallet_credits', label: 'Digital Wallet', icon: 'account_balance_wallet' }
            ] as method}
              <label class="flex items-center gap-3 p-3.5 rounded-md border cursor-pointer {paymentMethod === method.id ? 'border-brand-primary bg-brand-primary-soft/50' : 'border-border bg-surface-subtle'}">
                <input type="radio" name="pm" value={method.id} bind:group={paymentMethod} class="text-brand-primary" />
                <span class="material-symbols-outlined text-[20px] text-brand-primary">{method.icon}</span>
                <span class="text-[14px] font-semibold text-text-primary">{method.label}</span>
              </label>
            {/each}
          </div>

          <div class="flex flex-wrap gap-3 pt-2">
            <Button loading={status === 'processing'} onclick={() => submitCheckout('succeeded')}>
              Complete Purchase ({formatCurrency(course.priceCents, course.currency)})
            </Button>
            <Button variant="secondary" disabled={status === 'processing'} onclick={() => submitCheckout('failed')}>
              Simulate Declined State
            </Button>
          </div>
        </SurfaceCard>

        <SurfaceCard padding="lg" className="lg:col-span-5 flex flex-col gap-4">
          <h2 class="font-headline text-[18px] font-bold text-text-primary">Order Summary</h2>
          <div class="pb-4 border-b border-border flex flex-col gap-1">
            <p class="font-bold text-[15px] text-text-primary">{course.title}</p>
            <p class="text-[13px] text-text-secondary">Instructor: {course.creatorName}</p>
            <div class="pt-1">
              <Badge tone="purple">{course.pricingType.replace('_', ' ')}</Badge>
            </div>
          </div>
          <div class="flex items-center justify-between text-[15px] font-bold tabular-nums">
            <span>Total</span>
            <span class="text-brand-primary text-[20px]">{formatCurrency(course.priceCents, course.currency)}</span>
          </div>
        </SurfaceCard>
      </div>
    {/if}
  </div>
</AppShell>
