import esbuild from 'esbuild';
import { copyFileSync, mkdirSync, readdirSync, statSync } from 'fs';
import { join, dirname } from 'path';

const isWatch = process.argv.includes('--watch');

function copyDirSync(src, dest) {
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src)) {
    const srcPath = join(src, entry);
    const destPath = join(dest, entry);
    if (statSync(srcPath).isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      copyFileSync(srcPath, destPath);
    }
  }
}

/** @type {import('esbuild').Plugin} */
const copyStaticPlugin = {
  name: 'copy-static',
  setup(build) {
    build.onEnd(() => {
      // manifest.json
      copyFileSync('src/manifest.json', 'dist/manifest.json');

      // HTML files
      mkdirSync('dist/devtools', { recursive: true });
      copyFileSync('src/devtools/devtools.html', 'dist/devtools/devtools.html');
      mkdirSync('dist/panel', { recursive: true });
      copyFileSync('src/panel/panel.html', 'dist/panel/panel.html');
      copyFileSync('src/panel/panel.css', 'dist/panel/panel.css');

      // Icons
      copyDirSync('icons', 'dist/icons');

      // Locales
      copyDirSync('src/_locales', 'dist/_locales');
    });
  },
};

const buildOptions = {
  entryPoints: [
    'src/background/background.js',
    'src/devtools/devtools.js',
    'src/panel/panel.jsx',
  ],
  bundle: true,
  outdir: 'dist',
  // Preserve directory structure in output
  outbase: 'src',
  format: 'iife',
  target: ['firefox115'],
  jsx: 'automatic',
  jsxImportSource: 'preact',
  plugins: [copyStaticPlugin],
  logLevel: 'info',
};

if (isWatch) {
  const ctx = await esbuild.context(buildOptions);
  await ctx.watch();
  console.log('Watching for changes...');
} else {
  await esbuild.build(buildOptions);
}
