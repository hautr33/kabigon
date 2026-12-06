/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
    plugins: [
        react(),
        // Cài lên màn hình điện thoại như app + chơi được khi mất mạng.
        // Chỉ hoạt động trong bản build (npm run build / preview), không ảnh hưởng npm run dev.
        VitePWA({
            registerType: 'autoUpdate', // có bản mới là tự cập nhật, không kẹt bản cũ
            includeAssets: ['icon.svg'],
            manifest: {
                name: 'Mùng 6 Của Trăm',
                short_name: 'Mùng 6',
                lang: 'vi',
                start_url: './',
                scope: './',
                display: 'standalone',
                orientation: 'any',
                background_color: '#2b2350',
                theme_color: '#2b2350',
                icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
            },
            workbox: {
                globPatterns: ['**/*.{js,css,html,svg,png,webp,mp3,json,ttf,woff2}'], // ttf: font pixel nông trại (FmPixel/FmTitle) — thiếu thì offline rơi về font dự phòng
                maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
                runtimeCaching: [
                    {
                        urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
                        handler: 'StaleWhileRevalidate',
                        options: { cacheName: 'google-fonts', expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 } },
                    },
                ],
            },
        }),
    ],
    // Đường dẫn tương đối: chạy được trên GitHub Pages dù repo tên gì.
    base: './',
    test: {
        setupFiles: ['src/test/setup.ts'],
    },
});
