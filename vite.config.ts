import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // esbuild-wasm 只在 Playground 页按需动态 import；提前声明预构建，避免开发服务器运行中才首次发现依赖而返回 504
  optimizeDeps: { include: ['esbuild-wasm'] },
});
