import { readFile, readdir } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { load as loadYaml } from 'js-yaml';
import { PolicyConfigSchema, type PolicyConfig } from './config-schema.js';

export interface LoadedConfig {
  default: PolicyConfig;
  repoOverrides: Record<string, PolicyConfig>;
}

export async function loadAllConfigs(configDir: string): Promise<LoadedConfig> {
  const entries = await readdir(configDir, { withFileTypes: true });
  const yamlFiles = entries.filter((e) => e.isFile() && extname(e.name) === '.yml');

  let defaultConfig: PolicyConfig | null = null;
  const repoOverrides: Record<string, PolicyConfig> = {};

  for (const file of yamlFiles) {
    const filePath = join(configDir, file.name);
    const raw = await readFile(filePath, 'utf-8');
    let parsed: unknown;
    try {
      parsed = loadYaml(raw);
    } catch (err) {
      throw new Error(`Failed to parse YAML file '${filePath}': ${String(err)}`);
    }

    const result = PolicyConfigSchema.safeParse(parsed);
    if (!result.success) {
      throw new Error(`Invalid policy config in '${filePath}': ${result.error.message}`);
    }

    const config = result.data;
    if (file.name === 'default.yml') {
      defaultConfig = config;
    } else {
      // Use repo field from YAML if present, else derive from filename
      const repo = config.repo ?? file.name.replace(/\.yml$/, '').replace(/-/g, '/');
      repoOverrides[repo] = config;
    }
  }

  if (!defaultConfig) {
    throw new Error(`No default.yml found in config directory: ${configDir}`);
  }

  return { default: defaultConfig, repoOverrides };
}
