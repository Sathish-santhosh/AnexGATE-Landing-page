import fs from 'node:fs';
import path from 'node:path';

/**
 * Equivalent to com.mxgraph.online.SecretFacade
 * Reads secrets from SECRETS_DIR/<key> (defaulting to WEB-INF/<key>) or environment variables.
 */
export function getSecret(key: string): string {
  const envVal = process.env[key.toUpperCase()];
  if (envVal !== undefined && envVal !== '') {
    return envVal.replace(/\r?\n/g, '');
  }

  const secretsDir = process.env.SECRETS_DIR || path.resolve(process.cwd(), 'webapp/WEB-INF');
  const filePath = path.join(secretsDir, key);

  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return content.replace(/\r?\n/g, '');
  } catch {
    throw new Error(`Reading secret ${key} failed.`);
  }
}
