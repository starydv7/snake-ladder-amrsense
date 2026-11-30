import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// base './' lets the built files load from an Android WebView (file:// or assets).
// `vite build --mode rn` makes ONE self-contained index.html (code, fonts and art inlined)
// for the AMRsense React Native app. See rn-integration/README.md.
export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'rn' ? [viteSingleFile({ removeViteModuleLoader: true })] : [])],
  base: './',
  build: {
    target: 'es2018',
    outDir: mode === 'rn' ? 'dist-rn' : 'dist'
  }
}));
