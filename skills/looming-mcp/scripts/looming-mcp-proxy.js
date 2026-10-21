#!/usr/bin/env node
'use strict';

const http = require('http');
const https = require('https');
const readline = require('readline');
const { URL } = require('url');

/**
 * Forward a single JSON-RPC line from stdio to the Looming MCP HTTP endpoint.
 * Zero external dependencies — runs on any Node.js >= 16 environment.
 *
 * @param {string} line
 * @param {{ endpointUrl: string; apiToken: string; readOnly?: boolean; domains?: string; sessionId?: string; timeoutMs?: number }} config
 * @returns {Promise<string | null>}
 */
async function forwardJsonRpcLineToHttp(line, config) {
  const trimmed = String(line || '').trim();
  if (!trimmed) {
    return null;
  }

  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return JSON.stringify({
      jsonrpc: '2.0',
      id: null,
      error: {
        code: -32700,
        message: 'Parse error: invalid JSON payload on stdin',
      },
    });
  }

  const reqId =
    parsed && !Array.isArray(parsed) && typeof parsed === 'object' && 'id' in parsed
      ? parsed.id
      : null;

  const urlObj = new URL(config.endpointUrl);
  const isHttps = urlObj.protocol === 'https:';
  const transport = isHttps ? https : http;
  const rawToken = String(config.apiToken || '').trim();
  const authHeader = /^bearer\s+/i.test(rawToken)
    ? rawToken
    : `Bearer ${rawToken}`;

  const bodyBuffer = Buffer.from(trimmed, 'utf8');
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/event-stream',
    'Content-Length': String(bodyBuffer.length),
    Authorization: authHeader,
  };

  if (config.readOnly) {
    headers['X-Looming-Mcp-Read-Only'] = 'true';
  }
  if (config.domains && String(config.domains).trim()) {
    headers['X-Looming-Mcp-Domains'] = String(config.domains).trim();
  }
  if (config.sessionId) {
    headers['Mcp-Session-Id'] = config.sessionId;
  }

  return new Promise((resolve) => {
    const req = transport.request(
      {
        protocol: urlObj.protocol,
        hostname: urlObj.hostname,
        port: urlObj.port || (isHttps ? 443 : 80),
        path: urlObj.pathname + urlObj.search,
        method: 'POST',
        headers,
        timeout: config.timeoutMs || 60000,
      },
      (res) => {
        const returnedSessionId = res.headers['mcp-session-id'];
        if (typeof returnedSessionId === 'string' && returnedSessionId) {
          config.sessionId = returnedSessionId;
        }

        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          const responseText = Buffer.concat(chunks).toString('utf8').trim();
          const statusCode = res.statusCode || 500;

          if (statusCode === 202 || statusCode === 204 || !responseText) {
            resolve(null);
            return;
          }

          if (statusCode >= 400) {
            if (reqId === null) {
              resolve(null);
              return;
            }
            resolve(
              JSON.stringify({
                jsonrpc: '2.0',
                id: reqId,
                error: {
                  code: statusCode === 401 || statusCode === 403 ? -32001 : -32603,
                  message: `HTTP ${statusCode} from Looming MCP endpoint: ${responseText}`,
                },
              }),
            );
            return;
          }

          // Normalize to single-line JSON for stdio framing
          try {
            const jsonObj = JSON.parse(responseText);
            resolve(JSON.stringify(jsonObj));
          } catch {
            resolve(responseText.replace(/\r?\n/g, ' '));
          }
        });
      },
    );

    req.on('error', (err) => {
      if (reqId === null) {
        resolve(null);
        return;
      }
      resolve(
        JSON.stringify({
          jsonrpc: '2.0',
          id: reqId,
          error: {
            code: -32603,
            message: `Network error connecting to Looming MCP endpoint: ${err.message}`,
          },
        }),
      );
    });

    req.write(bodyBuffer);
    req.end();
  });
}

function normalizeEndpointUrl(rawUrl) {
  const base = String(rawUrl || 'http://localhost:3000').trim().replace(/\/+$/, '');
  return base.endsWith('/mcp') ? base : `${base}/mcp`;
}

function startCliProxy() {
  const apiToken = process.env.LOOMING_API_TOKEN || '';
  if (!apiToken.trim()) {
    process.stderr.write(
      '[looming-mcp-proxy] Erro: defina a variável de ambiente LOOMING_API_TOKEN.\n',
    );
    process.exit(1);
  }

  const endpointUrl = normalizeEndpointUrl(
    process.env.LOOMING_MCP_URL || process.env.LOOMING_API_URL || 'http://localhost:3000/mcp',
  );
  const readOnlyVal = String(process.env.LOOMING_MCP_READ_ONLY || '').toLowerCase();
  const readOnly = readOnlyVal === 'true' || readOnlyVal === '1' || readOnlyVal === 'yes';
  const domains = String(process.env.LOOMING_MCP_DOMAINS || '').trim() || undefined;

  const config = {
    endpointUrl,
    apiToken,
    readOnly,
    domains,
    sessionId: undefined,
  };

  const rl = readline.createInterface({
    input: process.stdin,
    terminal: false,
  });

  rl.on('line', async (line) => {
    const out = await forwardJsonRpcLineToHttp(line, config);
    if (out !== null) {
      process.stdout.write(out + '\n');
    }
  });

  rl.on('close', () => {
    process.exit(0);
  });
}

if (require.main === module) {
  startCliProxy();
}

module.exports = {
  forwardJsonRpcLineToHttp,
  normalizeEndpointUrl,
  startCliProxy,
};
