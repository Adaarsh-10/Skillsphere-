import type { UserProfile } from '@skillsphere/shared';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../services/supabase';
import { apiRequest } from '../services/apiClient';
import { socketStore } from './socket.svelte';

class AuthStore {
  session = $state<Session | null>(null);
  profile = $state<UserProfile | null>(null);
  unreadMessages = $state(0);
  unreadNotifications = $state(0);
  loading = $state(true);
  initialized = $state(false);

  async init() {
    if (this.initialized) return;
    this.loading = true;
    const { data } = await supabase.auth.getSession();
    this.session = data.session;

    if (data.session) {
      await this.loadMe();
      socketStore.connect(data.session.access_token);
    }

    supabase.auth.onAuthStateChange(async (_event, newSession) => {
      this.session = newSession;
      if (newSession) {
        await this.loadMe();
        socketStore.connect(newSession.access_token);
      } else {
        this.profile = null;
        this.unreadMessages = 0;
        this.unreadNotifications = 0;
        socketStore.disconnect();
      }
    });

    this.initialized = true;
    this.loading = false;
  }

  async loadMe() {
    try {
      const data = await apiRequest<{
        profile: UserProfile;
        unreadMessages: number;
        unreadNotifications: number;
      }>('/me');
      this.profile = data.profile;
      this.unreadMessages = data.unreadMessages;
      this.unreadNotifications = data.unreadNotifications;
    } catch (err) {
      console.error('Failed to load profile:', err);
    }
  }

  async signOut() {
    await supabase.auth.signOut();
    this.session = null;
    this.profile = null;
    socketStore.disconnect();
  }
}

export const auth = new AuthStore();
