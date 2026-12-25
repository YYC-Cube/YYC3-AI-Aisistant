import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'
import path from 'path'

export default defineConfig(({ mode }) => {
  const isAnalyze = mode === 'analyze'

  return {
    plugins: [
      react(),
      isAnalyze && visualizer({
        open: true,
        gzipSize: true,
        brotliSize: true,
        filename: 'stats.html',
      }),
    ].filter(Boolean),
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './'),
        '@components': path.resolve(__dirname, './components'),
        '@hooks': path.resolve(__dirname, './hooks'),
        '@services': path.resolve(__dirname, './services'),
        '@repositories': path.resolve(__dirname, './repositories'),
        '@types': path.resolve(__dirname, './types'),
        '@utils': path.resolve(__dirname, './utils'),
      },
    },
    server: {
      port: 5173,
      host: true,
      strictPort: false,
      proxy: {
        '/api': {
          target: 'http://localhost:3721',
          changeOrigin: true,
        },
      },
    },
    build: {
      outDir: 'dist',
      sourcemap: isAnalyze,
      // vite 8：esbuild 需单独安装，默认走 oxc 压缩
      minify: isAnalyze ? false : 'oxc',
      rollupOptions: {
        output: {
          // vite 8 (rolldown) 的 manualChunks 仅支持函数形式（对象形式 TS2769 / 运行时 not a function）
          manualChunks(id: string) {
            if (!id.includes('/node_modules/')) return undefined;
            if (/(?:^|\/)node_modules\/(?:react|react-dom)\//.test(id)) return 'react-vendor';
            if (/(?:^|\/)node_modules\/(?:sonner|@radix-ui\/react-dialog|@radix-ui\/react-dropdown-menu)\//.test(id)) return 'ui-vendor';
            if (/(?:^|\/)node_modules\/framer-motion\//.test(id)) return 'framer-motion';
            if (/(?:^|\/)node_modules\/lucide-react\//.test(id)) return 'lucide-icons';
            return undefined;
          },
          chunkFileNames: 'assets/[name]-[hash].js',
          entryFileNames: 'assets/[name]-[hash].js',
          assetFileNames: 'assets/[name]-[hash].[ext]',
        },
      },
      chunkSizeWarningLimit: 500,
      reportCompressedSize: true,
    },
  }
})
