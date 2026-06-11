import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.melody.rhythm.game',
  appName: 'Melody',
  webDir: 'dist',
  // Android specific
  android: {
    allowMixedContent: true,
    captureInput: true,
    webContentsDebuggingEnabled: true,
  },
  server: {
    // Use Android's built-in file serving (no need for live reload in production)
    cleartext: true,
  },
};

export default config;
