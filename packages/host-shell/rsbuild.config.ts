import { defineConfig } from '@rsbuild/core';
import { pluginReact } from '@rsbuild/plugin-react';
import { pluginModuleFederation } from '@module-federation/rsbuild-plugin';

export default defineConfig({
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: 'host_shell',
      remotes: {
        mfe_analytics: 'mfe_analytics@http://localhost:3002/mf-manifest.json',
      },
      shared: {
        react: {
          singleton: true,
          eager: true,
          requiredVersion: '^18.3.1',
        },
        'react-dom': {
          singleton: true,
          eager: true,
          requiredVersion: '^18.3.1',
        },
        '@studio/shared-contracts': {
          singleton: true,
          eager: true,
        },
      },
    }),
  ],
  server: {
    port: 3000,
  },
  html: {
    title: 'Collaborative Workflow Canvas & Micro-Frontend Studio',
  },
});
