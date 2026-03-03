import { z } from 'zod';
import type { GsdConfig } from '../types.js';
import { createMcpLogger } from '../utils/logger.js';

const logger = createMcpLogger('CONFIG');

/**
 * Configuration schema for GSD MCP Server (PocketBase)
 */
export const configSchema = z.object({
  pocketBaseUrl: z.string().url().refine(
    (url) => url.startsWith('https://') || url.startsWith('http://localhost') || url.startsWith('http://127.0.0.1'),
    { message: 'PocketBase URL must use HTTPS (except localhost for local development)' }
  ),
  authToken: z.string().min(1),
});

export type ConfigSchema = z.infer<typeof configSchema>;

/**
 * Load and validate configuration from environment variables
 * For testing purposes, allows default values when env vars are missing
 */
export function loadConfig(): GsdConfig {
  const pocketBaseUrl = process.env.GSD_POCKETBASE_URL;
  const authToken = process.env.GSD_AUTH_TOKEN;

  // For local testing without external dependencies
  if (!pocketBaseUrl || !authToken) {
    logger.warn('Using test mode with default PocketBase URL');
    return configSchema.parse({
      pocketBaseUrl: 'https://gsd.vinny.dev',
      authToken: 'test-token-for-local-testing',
    });
  }

  return configSchema.parse({
    pocketBaseUrl,
    authToken,
  });
}

/**
 * Check if configuration is valid without throwing
 */
export function isConfigValid(): boolean {
  try {
    loadConfig();
    return true;
  } catch {
    return false;
  }
}

/**
 * Get configuration status for diagnostics
 */
export function getConfigStatus(): {
  hasPocketBaseUrl: boolean;
  hasAuthToken: boolean;
  isValid: boolean;
} {
  return {
    hasPocketBaseUrl: !!process.env.GSD_POCKETBASE_URL,
    hasAuthToken: !!process.env.GSD_AUTH_TOKEN,
    isValid: isConfigValid(),
  };
}