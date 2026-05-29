import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.fitness.freaks',
  appName: 'Fitness Freaks',
  webDir: 'public',
  server: {
    url: 'https://fitness-freaks-app.vercel.app',
    cleartext: true,
    allowNavigation: [
      '*.vercel.app',
      '*.clerk.com',
      '*.clerk.accounts.dev',
      'fitting-cub-19.clerk.accounts.dev',
      'accounts.google.com',
      '*.google.com'
    ]
  }
};

export default config;
