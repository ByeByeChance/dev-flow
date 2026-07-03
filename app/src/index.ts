import { buildApp } from './app.js';

const server = await buildApp();

try {
  await server.listen({ port: 3000, host: '0.0.0.0' });
  console.log('Dev Flow server is running on http://localhost:3000');
} catch (err) {
  server.log.error(err);
  process.exit(1);
}
