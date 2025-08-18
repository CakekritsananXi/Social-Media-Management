import { apiClient } from '../config/api';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'admin' | 'manager' | 'editor' | 'viewer';
  permissions: string[];
  preferences: UserPreferences;
  lastLoginAt: string;
  createdAt: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  notifications: {
    email: boolean;
    push: boolean;
    slack: boolean;
    teams: boolean;
  };
  language: string;
  timezone: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface OAuthProvider {
  name: string;
  id: 'google' | 'microsoft' | 'linkedin' | 'facebook';
  clientId: string;
  redirectUri: string;
  scopes: string[];
}

class AuthService {
  private user: User | null = null;
  private tokens: AuthTokens | null = null;
  private refreshTimer: NodeJS.Timeout | null = null;

  constructor() {
    this.initializeAuth();
  }

  // Initialize authentication state from localStorage
  private initializeAuth() {
    const storedUser = localStorage.getItem('auth_user');
    const storedTokens = localStorage.getItem('auth_tokens');

    if (storedUser && storedTokens) {
      try {
        this.user = JSON.parse(storedUser);
        this.tokens = JSON.parse(storedTokens);
        this.setupTokenRefresh();
      } catch (error) {
        console.error('Failed to parse stored auth data:', error);
        this.logout();
      }
    }
  }

  // Email/Password Login
  async login(credentials: LoginCredentials): Promise<User> {
    try {
      const response = await apiClient.post('/auth/login', credentials);
      
      this.user = response.user;
      this.tokens = response.tokens;
      
      this.saveAuthData();
      this.setupTokenRefresh();
      
      return this.user;
    } catch (error) {
      throw new Error('Login failed. Please check your credentials.');
    }
  }

  // OAuth 2.0 Login
  async loginWithOAuth(provider: OAuthProvider['id']): Promise<string> {
    try {
      const response = await apiClient.post('/auth/oauth/initiate', { provider });
      
      // Redirect to OAuth provider
      const authUrl = new URL(response.authUrl);
      authUrl.searchParams.append('state', response.state);
      
      // Store state for verification
      sessionStorage.setItem('oauth_state', response.state);
      sessionStorage.setItem('oauth_provider', provider);
      
      return authUrl.toString();
    } catch (error) {
      throw new Error(`Failed to initiate ${provider} login`);
    }
  }

  // Handle OAuth callback
  async handleOAuthCallback(code: string, state: string): Promise<User> {
    const storedState = sessionStorage.getItem('oauth_state');
    const provider = sessionStorage.getItem('oauth_provider');

    if (!storedState || storedState !== state) {
      throw new Error('Invalid OAuth state');
    }

    if (!provider) {
      throw new Error('OAuth provider not found');
    }

    try {
      const response = await apiClient.post('/auth/oauth/callback', {
        code,
        state,
        provider
      });

      this.user = response.user;
      this.tokens = response.tokens;

      this.saveAuthData();
      this.setupTokenRefresh();

      // Clear OAuth session data
      sessionStorage.removeItem('oauth_state');
      sessionStorage.removeItem('oauth_provider');

      return this.user;
    } catch (error) {
      throw new Error('OAuth authentication failed');
    }
  }

  // Refresh access token
  async refreshToken(): Promise<AuthTokens> {
    if (!this.tokens?.refreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      const response = await apiClient.post('/auth/refresh', {
        refreshToken: this.tokens.refreshToken
      });

      this.tokens = response.tokens;
      this.saveAuthData();
      this.setupTokenRefresh();

      return this.tokens;
    } catch (error) {
      // If refresh fails, logout user
      this.logout();
      throw new Error('Session expired. Please login again.');
    }
  }

  // Logout
  async logout(): Promise<void> {
    try {
      if (this.tokens?.refreshToken) {
        await apiClient.post('/auth/logout', {
          refreshToken: this.tokens.refreshToken
        });
      }
    } catch (error) {
      console.error('Logout API call failed:', error);
    } finally {
      this.clearAuthData();
    }
  }

  // Get current user
  getCurrentUser(): User | null {
    return this.user;
  }

  // Get access token
  getAccessToken(): string | null {
    return this.tokens?.accessToken || null;
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!(this.user && this.tokens && this.tokens.expiresAt > Date.now());
  }

  // Check if user has permission
  hasPermission(permission: string): boolean {
    return this.user?.permissions.includes(permission) || false;
  }

  // Check if user has role
  hasRole(role: User['role']): boolean {
    return this.user?.role === role;
  }

  // Update user profile
  async updateProfile(updates: Partial<Pick<User, 'name' | 'avatar' | 'preferences'>>): Promise<User> {
    if (!this.user) {
      throw new Error('User not authenticated');
    }

    try {
      const response = await apiClient.put('/auth/profile', updates);
      this.user = { ...this.user, ...response };
      
      this.saveAuthData();
      return this.user;
    } catch (error) {
      throw new Error('Failed to update profile');
    }
  }

  // Change password
  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    try {
      await apiClient.post('/auth/change-password', {
        currentPassword,
        newPassword
      });
    } catch (error) {
      throw new Error('Failed to change password');
    }
  }

  // Request password reset
  async requestPasswordReset(email: string): Promise<void> {
    try {
      await apiClient.post('/auth/reset-password', { email });
    } catch (error) {
      throw new Error('Failed to send password reset email');
    }
  }

  // Reset password with token
  async resetPassword(token: string, newPassword: string): Promise<void> {
    try {
      await apiClient.post('/auth/reset-password/confirm', {
        token,
        newPassword
      });
    } catch (error) {
      throw new Error('Failed to reset password');
    }
  }

  // Setup automatic token refresh
  private setupTokenRefresh() {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
    }

    if (!this.tokens) return;

    // Refresh token 5 minutes before expiry
    const refreshTime = this.tokens.expiresAt - Date.now() - (5 * 60 * 1000);
    
    if (refreshTime > 0) {
      this.refreshTimer = setTimeout(() => {
        this.refreshToken().catch(console.error);
      }, refreshTime);
    }
  }

  // Save authentication data to localStorage
  private saveAuthData() {
    if (this.user && this.tokens) {
      localStorage.setItem('auth_user', JSON.stringify(this.user));
      localStorage.setItem('auth_tokens', JSON.stringify(this.tokens));
    }
  }

  // Clear authentication data
  private clearAuthData() {
    this.user = null;
    this.tokens = null;
    
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }

    localStorage.removeItem('auth_user');
    localStorage.removeItem('auth_tokens');
    sessionStorage.removeItem('oauth_state');
    sessionStorage.removeItem('oauth_provider');
  }
}

// Export singleton instance
export const authService = new AuthService();

// OAuth providers configuration
export const oauthProviders: OAuthProvider[] = [
  {
    name: 'Google',
    id: 'google',
    clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
    redirectUri: `${window.location.origin}/auth/callback/google`,
    scopes: ['openid', 'email', 'profile']
  },
  {
    name: 'Microsoft',
    id: 'microsoft',
    clientId: import.meta.env.VITE_MICROSOFT_CLIENT_ID || '',
    redirectUri: `${window.location.origin}/auth/callback/microsoft`,
    scopes: ['openid', 'email', 'profile']
  },
  {
    name: 'LinkedIn',
    id: 'linkedin',
    clientId: import.meta.env.VITE_LINKEDIN_CLIENT_ID || '',
    redirectUri: `${window.location.origin}/auth/callback/linkedin`,
    scopes: ['r_liteprofile', 'r_emailaddress']
  }
];
