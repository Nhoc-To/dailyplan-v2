import { defineConfig, type InlineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import electron from 'vite-plugin-electron';
import renderer from 'vite-plugin-electron-renderer';

// The Electron plugin supplies Rolldown's platform option even on Rollup-based Vite.
function desktopBuild(preload = false): InlineConfig {
  return {
    plugins: [{
      name: 'dailyplan-electron-output',
      configResolved(config) {
        Reflect.deleteProperty(config.build.rollupOptions, 'platform');
        if (preload && config.build.lib) {
          config.build.lib.formats = ['cjs'];
          config.build.lib.fileName = () => '[name].cjs';
        }
      },
    }],
  };
}

export default defineConfig({
  plugins: [
    react(),
    electron([
      {
        entry: 'electron/main.ts',
        vite: desktopBuild(),
        onstart(options) {
          options.startup();
        },
      },
      {
        entry: 'electron/preload.ts',
        vite: desktopBuild(true),
        onstart(options) {
          options.reload();
        },
      },
      {
        entry: 'electron/overlayPreload.ts',
        vite: desktopBuild(true),
        onstart(options) {
          options.reload();
        },
      },
    ]),
    renderer(),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/lucide-react')) {
            return 'vendor-icons';
          }
        },
      },
    },
  },
});
