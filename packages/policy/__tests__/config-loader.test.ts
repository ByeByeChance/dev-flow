import { describe, it, expect } from 'vitest';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAllConfigs } from '../src/config-loader.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const FIXTURES_DIR = resolve(__dirname, 'fixtures');

describe('config-loader', () => {
  // 1. loads valid default config
  it('loads valid default config', async () => {
    const result = await loadAllConfigs(resolve(FIXTURES_DIR, 'valid'));

    expect(result.default).toBeDefined();
    expect(result.default.defaults).toBeDefined();
    expect(result.default.defaults?.tier).toBe('standard');
    expect(result.default.defaults?.scoreGate).toBe(70);

    const featDev = result.default.paths['feat->dev'];
    expect(featDev).toBeDefined();
    expect(featDev?.tier).toBe('light');
    expect(featDev?.autoMerge?.enabled).toBe(true);
  });

  // 2. loads repo override config
  it('loads repo override config', async () => {
    const result = await loadAllConfigs(resolve(FIXTURES_DIR, 'valid'));

    const repoOverride = result.repoOverrides['frontend/web-app'];
    expect(repoOverride).toBeDefined();
    expect(repoOverride?.repo).toBe('frontend/web-app');
    expect(repoOverride?.allowAllActors).toBe(false);
    expect(repoOverride?.actors).toContain('frontend-lead');
    expect(repoOverride?.actors).toContain('architect');
  });

  // 3. throws on missing config directory
  it('throws on missing config directory', async () => {
    await expect(loadAllConfigs('/nonexistent/path/xyz')).rejects.toThrow();
  });

  // 4. throws on malformed YAML
  it('throws on malformed YAML', async () => {
    await expect(loadAllConfigs(resolve(FIXTURES_DIR, 'malformed'))).rejects.toThrow(
      /Failed to parse YAML file/,
    );
  });

  // 5. throws on invalid tier value
  it('throws on invalid tier value', async () => {
    await expect(loadAllConfigs(resolve(FIXTURES_DIR, 'invalid-tier'))).rejects.toThrow(
      /Invalid policy config/,
    );
  });

  // 6. throws on scoreGate out of range
  it('throws on scoreGate out of range', async () => {
    await expect(loadAllConfigs(resolve(FIXTURES_DIR, 'invalid-score-range'))).rejects.toThrow(
      /Invalid policy config/,
    );
  });

  // 7. throws on missing required field (paths)
  it('throws on missing required field', async () => {
    await expect(loadAllConfigs(resolve(FIXTURES_DIR, 'invalid-missing-paths'))).rejects.toThrow(
      /Invalid policy config/,
    );
  });

  // 8. loads minimal config
  it('loads minimal config', async () => {
    const result = await loadAllConfigs(resolve(FIXTURES_DIR, 'minimal'));

    expect(result.default).toBeDefined();
    expect(result.default.defaults).toBeDefined();
    expect(result.default.paths).toBeDefined();
  });
});
