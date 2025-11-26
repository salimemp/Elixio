/**
 * Social Login Configuration
 * Manages Google, Facebook, and GitHub OAuth integrations
 */

export interface SocialLoginProvider {
  name: 'google' | 'facebook' | 'github';
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  scopes: string[];
  isAvailable: boolean;
  isConfigured: boolean;
}

export interface SocialLoginConfig {
  google: SocialLoginProvider;
  facebook: SocialLoginProvider;
  github: SocialLoginProvider;
}

/**
 * Social Login Configuration
 * Load from environment variables
 */
export const socialLoginConfig: SocialLoginConfig = {
  google: {
    name: 'google',
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    redirectUri: process.env.GOOGLE_REDIRECT_URI || 'https://elixio.marketplace/auth/google/callback',
    scopes: ['profile', 'email'],
    isAvailable: !!process.env.GOOGLE_CLIENT_ID,
    isConfigured: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
  },
  facebook: {
    name: 'facebook',
    clientId: process.env.FACEBOOK_APP_ID || '',
    clientSecret: process.env.FACEBOOK_APP_SECRET || '',
    redirectUri: process.env.FACEBOOK_REDIRECT_URI || 'https://elixio.marketplace/auth/facebook/callback',
    scopes: ['public_profile', 'email'],
    isAvailable: !!process.env.FACEBOOK_APP_ID,
    isConfigured: !!(process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET),
  },
  github: {
    name: 'github',
    clientId: process.env.GITHUB_CLIENT_ID || '',
    clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
    redirectUri: process.env.GITHUB_REDIRECT_URI || 'https://elixio.marketplace/auth/github/callback',
    scopes: ['user:email', 'read:user'],
    isAvailable: !!process.env.GITHUB_CLIENT_ID,
    isConfigured: !!(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET),
  },
};

/**
 * Get available social login providers
 */
export function getAvailableProviders(): Array<'google' | 'facebook' | 'github'> {
  const available: Array<'google' | 'facebook' | 'github'> = [];

  if (socialLoginConfig.google.isAvailable) available.push('google');
  if (socialLoginConfig.facebook.isAvailable) available.push('facebook');
  if (socialLoginConfig.github.isAvailable) available.push('github');

  return available;
}

/**
 * Check if provider is configured
 */
export function isProviderConfigured(provider: 'google' | 'facebook' | 'github'): boolean {
  return socialLoginConfig[provider].isConfigured;
}

/**
 * Get provider configuration
 */
export function getProviderConfig(provider: 'google' | 'facebook' | 'github'): SocialLoginProvider {
  return socialLoginConfig[provider];
}

/**
 * Verify all required social login environment variables
 */
export function verifySocialLoginSetup(): {
  configured: boolean;
  providers: Record<string, { available: boolean; configured: boolean }>;
  missingEnvVars: string[];
} {
  const missingEnvVars: string[] = [];
  const providers: Record<string, { available: boolean; configured: boolean }> = {};

  // Check Google
  if (!process.env.GOOGLE_CLIENT_ID) missingEnvVars.push('GOOGLE_CLIENT_ID');
  if (!process.env.GOOGLE_CLIENT_SECRET) missingEnvVars.push('GOOGLE_CLIENT_SECRET');
  providers.google = {
    available: socialLoginConfig.google.isAvailable,
    configured: socialLoginConfig.google.isConfigured,
  };

  // Check Facebook
  if (!process.env.FACEBOOK_APP_ID) missingEnvVars.push('FACEBOOK_APP_ID');
  if (!process.env.FACEBOOK_APP_SECRET) missingEnvVars.push('FACEBOOK_APP_SECRET');
  providers.facebook = {
    available: socialLoginConfig.facebook.isAvailable,
    configured: socialLoginConfig.facebook.isConfigured,
  };

  // Check GitHub
  if (!process.env.GITHUB_CLIENT_ID) missingEnvVars.push('GITHUB_CLIENT_ID');
  if (!process.env.GITHUB_CLIENT_SECRET) missingEnvVars.push('GITHUB_CLIENT_SECRET');
  providers.github = {
    available: socialLoginConfig.github.isAvailable,
    configured: socialLoginConfig.github.isConfigured,
  };

  return {
    configured: getAvailableProviders().length > 0,
    providers,
    missingEnvVars,
  };
}

/**
 * Social Login Status Report
 */
export function getSocialLoginStatus(): string {
  const status = verifySocialLoginSetup();
  let report = 'Social Login Configuration Status:\n';
  report += '================================\n\n';

  report += `Overall Status: ${status.configured ? '✅ Configured' : '⚠️ Partially Configured'}\n\n`;

  report += 'Provider Status:\n';
  report += `- Google: ${status.providers.google.configured ? '✅ Configured' : status.providers.google.available ? '⚠️ Available (needs secret)' : '❌ Not Available'}\n`;
  report += `- Facebook: ${status.providers.facebook.configured ? '✅ Configured' : status.providers.facebook.available ? '⚠️ Available (needs secret)' : '❌ Not Available'}\n`;
  report += `- GitHub: ${status.providers.github.configured ? '✅ Configured' : status.providers.github.available ? '⚠️ Available (needs secret)' : '❌ Not Available'}\n\n`;

  if (status.missingEnvVars.length > 0) {
    report += `Missing Environment Variables:\n`;
    status.missingEnvVars.forEach((envVar) => {
      report += `- ${envVar}\n`;
    });
  }

  return report;
}

/**
 * OAuth callback handlers
 */
export interface OAuthCallbackData {
  provider: 'google' | 'facebook' | 'github';
  profile: {
    id: string;
    email: string;
    name: string;
    picture?: string;
  };
  accessToken: string;
  refreshToken?: string;
}

/**
 * Handle OAuth callback
 */
export async function handleOAuthCallback(
  provider: 'google' | 'facebook' | 'github',
  code: string,
  state: string
): Promise<OAuthCallbackData | null> {
  const config = getProviderConfig(provider);

  if (!config.isConfigured) {
    console.error(`${provider} is not configured`);
    return null;
  }

  try {
    // This would call the actual OAuth provider API
    // Implementation depends on the specific provider
    console.log(`Processing ${provider} OAuth callback with code: ${code}`);
    return null;
  } catch (error) {
    console.error(`OAuth callback error for ${provider}:`, error);
    return null;
  }
}

/**
 * Generate OAuth authorization URL
 */
export function generateAuthorizationUrl(
  provider: 'google' | 'facebook' | 'github',
  state: string
): string {
  const config = getProviderConfig(provider);

  if (!config.isAvailable) {
    throw new Error(`${provider} is not available`);
  }

  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: 'code',
    state,
    scope: config.scopes.join(' '),
  });

  switch (provider) {
    case 'google':
      return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
    case 'facebook':
      return `https://www.facebook.com/v18.0/dialog/oauth?${params}`;
    case 'github':
      return `https://github.com/login/oauth/authorize?${params}`;
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}
