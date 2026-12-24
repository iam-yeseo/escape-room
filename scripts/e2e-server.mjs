import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

// The site as the browser tests meet it: the built page and the real Worker, on a local database
// that is made for this run and thrown away after it. Nothing here is part of what is deployed.
const wrangler = 'node_modules/wrangler/bin/wrangler.js';
const env = { ...process.env, CI: 'true' };
const port = Number(process.env.E2E_PORT ?? 8788);
const timestamp = Date.parse(process.env.E2E_NOW ?? '2026-10-30T00:00:00Z');
if (!Number.isInteger(port) || port < 1024 || port > 55000 || !Number.isFinite(timestamp)) throw new Error('Invalid E2E_PORT or E2E_NOW');
mkdirSync('.test-build', { recursive: true });
const state = mkdtempSync(`.test-build/e2e-${port}-`);
const cleanup = () => rmSync(state, { recursive: true, force: true });
process.once('exit', cleanup);

// wrangler.jsonc may hold comments and trailing commas; strings are left as they are.
const plain = text => text
  .replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (_, string) => string ?? '')
  .replace(/("(?:\\.|[^"\\])*")|,(\s*[}\]])/g, (_, string, close) => string ?? close);
const configPath = `${state}/wrangler.json`;
const config = JSON.parse(plain(readFileSync('wrangler.jsonc', 'utf8')));
config.main = './worker.js';
config.assets.directory = '../../dist';
for (const database of config.d1_databases) database.migrations_dir = '../../migrations';
// A test-only value. The deployed Worker reads its own secret.
config.vars = { ...config.vars, GUEST_COOKIE_SECRET: 'e2e-only-cookie-secret-of-32-chars' };
writeFileSync(configPath, JSON.stringify(config));

// The clock is stopped in this test build only: every run takes 0 ms, so finishing times can be
// asserted to the millisecond. The deployed Worker has no clock hook, header or test endpoint.
const artifact = await build({
  entryPoints: ['worker/index.ts'], bundle: true, format: 'esm', platform: 'browser', write: false,
  define: { Date: 'TestDate' },
  // With a stopped clock no run could ever be slow enough. The shortest accepted time is covered
  // with a moving clock in tests/escape.test.ts instead.
  plugins: [{ name: 'stopped-clock-pace', setup(bundle) {
    bundle.onLoad({ filter: /[\\/]worker[\\/]escape-pace\.ts$/ }, () => ({ contents: 'export const shortestClear = () => 0;' }));
  } }],
  banner: { js: `class TestDate extends Date { constructor(...args) { super(...(args.length ? args : [${timestamp}])); } static now() { return ${timestamp}; } }` },
});
writeFileSync(`${state}/worker.js`, artifact.outputFiles[0].text);

const run = args => {
  const result = spawnSync(process.execPath, [wrangler, ...args, '--config', configPath], { env, stdio: 'inherit' });
  if (result.status !== 0) { cleanup(); process.exit(result.status || 1); }
};
run(['d1', 'migrations', 'apply', 'DB', '--local', '--persist-to', state]);
const child = spawn(process.execPath, [wrangler, 'dev', '--local', '--port', String(port), '--inspector-port', String(port + 10000), '--persist-to', state, '--config', configPath], { env, stdio: 'inherit' });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
child.on('exit', code => { cleanup(); process.exit(code ?? 0); });
