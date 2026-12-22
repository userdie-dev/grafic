import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.grafic.app',
  appName: 'График смен',
  webDir: 'dist',
  plugins: {
    SystemBars: { initialViewportFitValueHint: 'cover' },
    // Проверка Capgo отключена: приложение проверяет GitHub Releases при запуске и выходе из фона.
    CapacitorUpdater: { autoUpdate: false, nativeUpdatePrompt: false }
  }
};

export default config;
