/**
 * The Content-Security-Policy of every built page (F-SEC-019).
 *
 * GitHub Pages sends no response header we choose, so the policy travels as the first tag after the charset in each
 * page's head: `<meta http-equiv="Content-Security-Policy">`. Scripts may come only from this site, plus the inline
 * scripts the build itself wrote, each named by its SHA-256: the theme's colour-mode script on every page, and the
 * one-line script on each old address the client-redirects plugin keeps. Styles keep 'unsafe-inline', because the
 * prerendered pages carry style attributes and Mermaid writes a <style> into every diagram it draws.
 *
 * A policy in a meta tag cannot carry frame-ancestors or report-uri; both need a response header.
 *
 * Every page is checked as it is written: each `<script` opening must be either a file from this site, a data block
 * (JSON-LD is never run) or an inline script whose hash is in the policy. A theme upgrade that changes the colour-mode
 * script, or markup the matcher does not recognise, fails the build instead of shipping a page whose script is blocked.
 */

import { createHash } from 'node:crypto';

const META = /<meta http-equiv="Content-Security-Policy" content="[^"]*">/g;
const SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/g;
const SCRIPT_OPENING = /<script\b/gi;
const JAVASCRIPT_TYPES = new Set(['', 'text/javascript', 'application/javascript', 'module']);

/** The value of a script element's `type`, lower-cased; '' when it has none. */
function scriptType(attributes: string): string {
  return /\btype="([^"]*)"/i.exec(attributes)?.[1]?.trim().toLowerCase() ?? '';
}

/** The SHA-256 source of an inline script, over its text as the browser reads it (line endings normalised). */
function hashSource(body: string): string {
  const text = body.replace(/\r\n?/g, '\n');
  return `'sha256-${createHash('sha256').update(text, 'utf8').digest('base64')}'`;
}

/**
 * The policy for one page: its inline scripts' hashes, and nothing from another origin.
 *
 * @param html The page's HTML.
 * @returns The policy and the number of script openings it accounts for.
 */
export function policyFor(html: string): { policy: string; accounted: number } {
  const hashes = new Set<string>();
  let accounted = 0;
  for (const [, attributes = '', body = ''] of html.matchAll(SCRIPT)) {
    accounted += 1;
    if (/\bsrc=/i.test(attributes) || !JAVASCRIPT_TYPES.has(scriptType(attributes))) continue;
    hashes.add(hashSource(body));
  }
  const scriptSources = ["'self'", ...[...hashes].toSorted()].join(' ');
  const policy = [
    "default-src 'self'",
    `script-src ${scriptSources}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    'upgrade-insecure-requests',
  ].join('; ');
  return { policy, accounted };
}

/**
 * The page with its policy as the first tag after the charset (an older policy tag is replaced).
 *
 * @param html The page's HTML.
 * @param name The page's path, for the error message.
 * @returns The HTML with the policy in its head.
 * @throws When the page has no head, or a script opening is not one the policy accounts for.
 */
export function withContentSecurityPolicy(html: string, name: string): string {
  const page = html.replace(META, '');
  const { policy, accounted } = policyFor(page);
  const openings = page.match(SCRIPT_OPENING)?.length ?? 0;
  if (openings !== accounted) {
    throw new Error(
      `content-security-policy: ${name} has ${openings} script openings but the policy accounts for ${accounted}.`,
    );
  }

  const tag = `<meta http-equiv="Content-Security-Policy" content="${policy}">`;
  const charset = /<meta charset="[^"]*">/i.exec(page);
  const head = /<head\b[^>]*>/i.exec(page);
  if (!head) throw new Error(`content-security-policy: ${name} has no <head>.`);
  const at = charset && charset.index > head.index ? charset.index + charset[0].length : head.index + head[0].length;
  const out = `${page.slice(0, at)}${tag}${page.slice(at)}`;

  const firstScript = out.search(SCRIPT_OPENING);
  if (firstScript !== -1 && firstScript < out.indexOf(tag)) {
    throw new Error(`content-security-policy: ${name} runs a script before its policy.`);
  }
  return out;
}

/** Every `.html` file under a folder. */
async function htmlFiles(dir: string): Promise<string[]> {
  const fs = await import('node:fs/promises');
  const path = await import('node:path');
  const entries = await fs.readdir(dir, { recursive: true, withFileTypes: true });
  return entries.filter((entry) => entry.isFile() && entry.name.endsWith('.html')).map((entry) => path.join(entry.parentPath, entry.name));
}

/**
 * Write the policy into every page of a finished build.
 *
 * @param outDir The build's output folder (one language).
 * @returns How many pages were written.
 */
export async function applyContentSecurityPolicy(outDir: string): Promise<number> {
  const fs = await import('node:fs/promises');
  const path = await import('node:path');
  const files = await htmlFiles(outDir);
  for (const file of files) {
    const html = await fs.readFile(file, 'utf8');
    await fs.writeFile(file, withContentSecurityPolicy(html, path.relative(outDir, file)), 'utf8');
  }
  return files.length;
}
