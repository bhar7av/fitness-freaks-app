import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.fitness.freaks',
  appName: 'Fitness Freaks',
  webDir: 'public',
  server: {
    url: 'https://fitness-freaks-app.vercel.app',
    cleartext: true
  }
};

export default config;
