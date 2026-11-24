import { defineConfig } from 'vite';
import { fileURLToPath } from 'url';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        geography: fileURLToPath(new URL('./geography.html', import.meta.url))
      }
    }
  }
});