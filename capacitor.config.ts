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
  },
  overrideUserAgent: "Mozilla/5.0 (Linux; Android 13; SM-S901B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/112.0.0.0 Mobile Safari/537.36 FitnessFreaksApp"
};

export default config;
