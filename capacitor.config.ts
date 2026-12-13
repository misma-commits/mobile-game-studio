import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.aurelio.mobilegamestudio',
  appName: 'Mobile Game Studio',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
  },
};

export default config;
