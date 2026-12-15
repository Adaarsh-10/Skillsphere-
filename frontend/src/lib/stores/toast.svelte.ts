export type ToastTone = 'info' | 'success' | 'warning' | 'danger';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
}

class ToastStore {
  items = $state<ToastMessage[]>([]);

  push(title: string, tone: ToastTone = 'info', description?: string) {
    const id = crypto.randomUUID();
    this.items = [...this.items, { id, title, tone, description }];
    setTimeout(() => this.dismiss(id), 4500);
  }

  dismiss(id: string) {
    this.items = this.items.filter((t) => t.id !== id);
  }
}

export const toast = new ToastStore();
