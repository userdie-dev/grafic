import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.grafic.app',
  appName: 'График смен',
  webDir: 'dist',
  plugins: {
    // Обновлением управляет src/app/services/updater.ts через GitHub Releases.
    CapacitorUpdater: { autoUpdate: false, nativeUpdatePrompt: false }
  }
};

export default config;
