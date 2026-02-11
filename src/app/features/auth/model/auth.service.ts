import { Injectable, computed, signal } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

import { environment } from '../../../../environments/environment';

interface LoginCredentials {
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly supabase: SupabaseClient;
  private readonly authInitPromise: Promise<void>;

  private readonly _isLoading = signal(false);
  private readonly _errorMessage = signal<string | null>(null);
  private readonly _isAuthenticated = signal(false);

  readonly isLoading = computed(() => this._isLoading());
  readonly errorMessage = computed(() => this._errorMessage());
  readonly isAuthenticated = computed(() => this._isAuthenticated());

  constructor() {
    this.supabase = createClient(environment.supabaseUrl, environment.supabaseAnonKey);
    this.authInitPromise = this.hydrateAuthState();
  }

  clearError(): void {
    this._errorMessage.set(null);
  }

  async ensureAuthState(): Promise<void> {
    await this.authInitPromise;
  }

  async login(credentials: LoginCredentials): Promise<boolean> {
    this._isLoading.set(true);
    this._errorMessage.set(null);

    try {
      const { data, error } = await this.supabase.auth.signInWithPassword(credentials);

      if (error) {
        this._isAuthenticated.set(false);
        this._errorMessage.set(this.mapSupabaseError(error.message));
        return false;
      }

      this._isAuthenticated.set(Boolean(data.session));
      return true;
    } catch {
      this._isAuthenticated.set(false);
      this._errorMessage.set('Nao foi possivel autenticar. Tente novamente em instantes.');
      return false;
    } finally {
      this._isLoading.set(false);
    }
  }

  async logout(): Promise<void> {
    await this.supabase.auth.signOut();
    this._isAuthenticated.set(false);
  }

  private async hydrateAuthState(): Promise<void> {
    const { data, error } = await this.supabase.auth.getSession();

    if (error) {
      this._isAuthenticated.set(false);
      return;
    }

    this._isAuthenticated.set(Boolean(data.session));
  }

  private mapSupabaseError(message: string): string {
    if (message.toLowerCase().includes('invalid login credentials')) {
      return 'Email ou senha invalidos.';
    }

    if (message.toLowerCase().includes('email not confirmed')) {
      return 'Confirme seu email antes de entrar.';
    }

    return 'Falha ao autenticar com o Supabase. Verifique os dados e tente novamente.';
  }
}

