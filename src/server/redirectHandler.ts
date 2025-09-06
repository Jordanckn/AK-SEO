import { createServer, IncomingMessage, ServerResponse } from 'http';
import { createServer as createHttpsServer } from 'https';
import { readFileSync } from 'fs';

const HTTP_PORT = parseInt(process.env.HTTP_PORT || '3000', 10);
const HTTPS_PORT = parseInt(process.env.HTTPS_PORT || '3001', 10);

function buildRedirectUrl(req: IncomingMessage): URL {
  const host = req.headers.host || '';
  const protoHeader = (req.headers['x-forwarded-proto'] as string) || (req.socket.encrypted ? 'https' : 'http');
  const url = new URL(req.url || '/', `${protoHeader}://${host}`);
  let pathname = url.pathname;
  let changed = false;

  // Remove index.html
  if (pathname.endsWith('index.html')) {
    pathname = pathname.slice(0, -'index.html'.length);
    changed = true;
  }

  // Compact duplicated language segments e.g., /en/en/ -> /en/
  pathname = pathname.replace(/^\/(en|fr)\/\1(\/|$)/, '/$1$2');

  // Ensure trailing slash
  if (!pathname.endsWith('/')) {
    pathname += '/';
    changed = true;
  }

  // Force HTTPS except on localhost
  const isLocalhost = host.startsWith('localhost') || host.startsWith('127.0.0.1');
  const needsHttps = protoHeader !== 'https' && !isLocalhost;

  const redirectUrl = new URL(url.toString());
  redirectUrl.pathname = pathname;

  if (needsHttps) {
    redirectUrl.protocol = 'https:';
    redirectUrl.port = HTTPS_PORT.toString();
    changed = true;
  }

  return changed || redirectUrl.toString() !== url.toString() ? redirectUrl : url;
}

function handler(req: IncomingMessage, res: ServerResponse) {
  const originalUrl = new URL(req.url || '/', `${req.socket.encrypted ? 'https' : 'http'}://${req.headers.host}`);
  const redirectUrl = buildRedirectUrl(req);

  if (redirectUrl.toString() !== originalUrl.toString()) {
    res.writeHead(301, { Location: redirectUrl.toString() });
    res.end();
    return;
  }

  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('OK');
}

export function startServers() {
  const httpServer = createServer(handler);
  httpServer.listen(HTTP_PORT, () => {
    console.log(`HTTP server listening on http://localhost:${HTTP_PORT}`);
  });

  try {
    const key = readFileSync('key.pem');
    const cert = readFileSync('cert.pem');
    const httpsServer = createHttpsServer({ key, cert }, handler);
    httpsServer.listen(HTTPS_PORT, () => {
      console.log(`HTTPS server listening on https://localhost:${HTTPS_PORT}`);
    });
  } catch (err) {
    // HTTPS certs not present; skip HTTPS server
  }
}

startServers();

export default handler;
