import { sites } from '@openai/sites-vite-plugin';
import tailwindcss from '@tailwindcss/postcss';
import vinext from 'vinext';
import { defineConfig, type Plugin } from 'vite';
import hostingConfig from './.openai/hosting.json';

const SITE_CREATOR_PLACEHOLDER_DATABASE_ID =
  '00000000-0000-4000-8000-000000000000';

const { d1, r2 } = hostingConfig;

// macOS Seatbelt blocks FSEvents, so Codex previews need polling for HMR.
const isCodexSeatbeltSandbox = process.env.CODEX_SANDBOX === 'seatbelt';

const localBindingConfig = {
  main: 'vinext/server/fetch-handler',
  compatibility_flags: ['nodejs_compat'],
  d1_databases: d1
    ? [
        {
          binding: d1,
          database_name: 'site-creator-d1',
          database_id: SITE_CREATOR_PLACEHOLDER_DATABASE_ID,
        },
      ]
    : [],
  r2_buckets: r2
    ? [
        {
          binding: r2,
          bucket_name: 'site-creator-r2',
        },
      ]
    : [],
};

// Nur diese Felder der Aufnahme-Liste liest lib/bird-recordings.ts; Prüfsummen
// und Schnittprotokoll bleiben im Repo, aber aus dem Browser-Bundle.
const recordingFields = new Set([
  'birdId',
  'path',
  'label',
  'author',
  'sourceUrl',
  'license',
  'licenseUrl',
  'durationSeconds',
  'description',
  'changes',
]);

/** Entfernt Daten aus dem Bundle, die die Anwendung nie liest. */
const trimUnusedData: Plugin = {
  name: 'trim-unused-data',
  enforce: 'pre',
  transform(code, id) {
    if (id.includes('/data/audio/sources.json'))
      return JSON.stringify(JSON.parse(code), (key, value) =>
        key === '' || /^\d+$/.test(key) || recordingFields.has(key)
          ? value
          : undefined,
      );
    // Phosphor legt alle sechs Strichstärken in jedes Icon; components/icons.tsx
    // verwendet nur regular und duotone.
    if (/@phosphor-icons\/react\/dist\/defs\/\w+\.es\.js/.test(id)) {
      const trimmed = code.replace(
        /  \[\n    "(?:bold|fill|light|thin)",\n[\s\S]*?\n  \],?\n/g,
        '',
      );
      if (
        !/"duotone"/.test(trimmed) ||
        !/"regular"/.test(trimmed) ||
        /"(?:bold|fill|light|thin)"/.test(trimmed)
      )
        this.error(`Unerwarteter Aufbau der Icon-Datei: ${id}`);
      return { code: trimmed, map: null };
    }
  },
};

export default defineConfig(async ({ command }) => {
  // Netlify serves the exported HTML and assets without a Worker runtime.
  if (process.env.NETLIFY || command === 'serve') {
    return {
      css: { postcss: { plugins: [tailwindcss()] } },
      plugins: [trimUnusedData, vinext()],
      server: isCodexSeatbeltSandbox
        ? { watch: { useFsEvents: false, usePolling: true } }
        : undefined,
    };
  }
  // Keep Wrangler and Miniflare state project-local. These are non-secret tool
  // settings; application environment belongs in ignored `.env*` files.
  process.env.WRANGLER_WRITE_LOGS ??= 'false';
  process.env.WRANGLER_LOG_PATH ??= '.wrangler/logs';
  process.env.MINIFLARE_REGISTRY_PATH ??= '.wrangler/registry';

  // Wrangler snapshots its log path while the Cloudflare plugin is imported.
  const { cloudflare } = await import('@cloudflare/vite-plugin');

  return {
    css: { postcss: { plugins: [tailwindcss()] } },
    server: isCodexSeatbeltSandbox
      ? { watch: { useFsEvents: false, usePolling: true } }
      : undefined,
    plugins: [
      trimUnusedData,
      vinext(),
      sites(),
      cloudflare({
        viteEnvironment: { name: 'rsc', childEnvironments: ['ssr'] },
        config: localBindingConfig,
      }),
    ],
  };
});
