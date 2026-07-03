import Fastify from 'fastify';

/**
 * Composition Root — the single assembly point for all module wiring.
 * Every dependency injection happens here, nowhere else.
 */
export async function buildApp() {
  const server = Fastify({
    logger: {
      level: process.env.LOG_LEVEL ?? 'info',
    },
  });

  // Health check
  server.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }));

  // TODO Phase 1: register routes, wire up Orchestrator with all adapters

  return server;
}
