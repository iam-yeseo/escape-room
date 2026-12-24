import { Miniflare, Response } from 'miniflare';

/** A Worker with a D1 database of its own, for tests. Without a script it only holds the database. */
export function createLocalD1({ script = 'export default { fetch() { return new Response("ok"); } };', persistence, bindings = {} } = {}) {
  const server = new Miniflare({
    cf: false,
    resourcePersistencePath: persistence,
    workers: [{ config: {
      name: 'local-test', compatibilityDate: '2026-08-06',
      manifest: { mainModule: 'worker.mjs', modules: { 'worker.mjs': { type: 'esm', contents: script } } },
      env: { ...Object.fromEntries(Object.entries(bindings).map(([name, value]) => [name, { type: 'text', value }])), DB: { type: 'd1', id: 'DB' } },
    } }],
  });
  // Miniflare wraps the response it fetched and drops the original. When that
  // one is garbage collected, undici cancels the body they share, so a test that
  // reads it a little later fails with "Body has already been read". Take the
  // whole body as it arrives.
  const dispatch = server.dispatchFetch;
  server.dispatchFetch = async (...args) => {
    const response = await dispatch(...args);
    return new Response(response.body && await response.arrayBuffer(), response);
  };
  return server;
}
