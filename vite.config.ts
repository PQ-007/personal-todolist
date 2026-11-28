/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icon.svg'],
      manifest: {
        id: '/',
        name: 'Calpis',
        short_name: 'Calpis',
        description: 'Weekly planner backed by Google Calendar',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        categories: ['productivity', 'utilities'],
        background_color: '#0a0a0a',
        theme_color: '#0a0a0a',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        // Shown in Android's install sheet (and on desktop) for a richer install prompt.
        screenshots: [
          { src: 'screenshots/phone-focus.png', sizes: '786x1702', type: 'image/png', form_factor: 'narrow', label: "Today's tasks in focus mode" },
          { src: 'screenshots/phone-plan.png', sizes: '786x1702', type: 'image/png', form_factor: 'narrow', label: 'Planning days on the calendar' },
          { src: 'screenshots/phone-task.png', sizes: '786x1702', type: 'image/png', form_factor: 'narrow', label: 'A task with its checklist' },
          { src: 'screenshots/wide-plan.png', sizes: '1440x900', type: 'image/png', form_factor: 'wide', label: 'The week and the to-do list' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // Install-sheet screenshots aren't needed offline.
        globIgnores: ['**/screenshots/**'],
        navigateFallback: '/index.html',
        // Never cache Google API or sign-in traffic in the service worker; /api/auth/* are
        // page loads (sign-in redirects) that must reach the Netlify function.
        navigateFallbackDenylist: [/^\/__/, /^\/api\//],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
  },
});
