import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';

export default defineConfig({
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: 'mfe_analytics',
      exposes: {
        './AnalyticsPanel': './src/AnalyticsPanel.tsx',
      },
      shared: {
        react: {
          singleton: true,
          requiredVersion: '^18.3.1',
        },
        'react-dom': {
          singleton: true,
          requiredVersion: '^18.3.1',
        },
        '@studio/shared-contracts': {
          singleton: true,
        },
      },
    }),
  ],
  server: {
    port: 3002,
    cors: true,
  },
});
