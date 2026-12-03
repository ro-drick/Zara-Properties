import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const htmlPages = [
  'index.html',
  'properties.html',
  'property.html',
  'buy.html',
  'rent.html',
  'sell.html',
  'landlords.html',
  'about.html',
  'locations.html',
  'area-guide.html',
  'insights.html',
  'article.html',
  'contact.html',
  'faq.html',
  'privacy.html',
];

export default defineConfig(() => {
  const input: Record<string, string> = {};
  for (const page of htmlPages) {
    const key = page.replace('.html', '');
    input[key] = path.resolve(__dirname, page);
  }

  return {
    plugins: [
      {
        name: 'copy-static-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const assetsDir = path.resolve(__dirname, 'assets');
          const distAssets = path.resolve(distDir, 'assets');
          if (fs.existsSync(distDir) && fs.existsSync(assetsDir)) {
            fs.cpSync(assetsDir, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    build: {
      rollupOptions: {
        input,
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
