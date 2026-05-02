import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const DOCS_BASE_URL = "https://docs.composio.dev/toolkits";

function toolkitUrl(toolkit) {
  return `${DOCS_BASE_URL}/${toolkit}`;
}

function decodeInlineRscChunks(html) {
  const re = /self\.__next_f\.push\(\[1,"([\s\S]*?)"\]\)/g;
  const chunks = [];

  for (const match of html.matchAll(re)) {
    try {
      chunks.push(JSON.parse(`"${match[1]}"`));
    } catch {
      // Ignore malformed chunks; the toolkit payload is large and easy to identify.
    }
  }

  return chunks;
}

export function parseToolkitPayload(html, toolkit) {
  const chunks = decodeInlineRscChunks(html);
  const payloadChunk = chunks.find((chunk) =>
    chunk.includes(`"toolkit":{"slug":"${toolkit}"`)
  );

  if (!payloadChunk) {
    throw new Error(`Could not locate toolkit payload for "${toolkit}"`);
  }

  const separator = payloadChunk.indexOf(":");
  if (separator === -1) {
    throw new Error(`Toolkit payload for "${toolkit}" is malformed`);
  }

  const decoded = JSON.parse(payloadChunk.slice(separator + 1));
  const toolkitPayload = decoded?.[3]?.toolkit;

  if (!toolkitPayload?.slug || !Array.isArray(toolkitPayload.tools)) {
    throw new Error(`Decoded toolkit payload for "${toolkit}" is incomplete`);
  }

  return toolkitPayload;
}

async function fetchText(url) {
  const response = await fetch(url, {
    headers: {
      "user-agent": "dep-graph-builder/1.0",
      accept: "text/html,application/xhtml+xml",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
  }

  return response.text();
}

export async function loadToolkit(toolkit, options) {
  const { artifactDir, refresh = false, localHtmlDir = null } = options;
  const cacheDir = path.join(artifactDir, "cache");
  await mkdir(cacheDir, { recursive: true });

  const cachedHtmlPath = path.join(cacheDir, `${toolkit}.html`);
  const cachedToolkitPath = path.join(cacheDir, `${toolkit}.toolkit.json`);

  let html;
  if (localHtmlDir) {
    html = await readFile(path.join(localHtmlDir, `${toolkit}.html`), "utf8");
    await writeFile(cachedHtmlPath, html, "utf8");
  } else if (!refresh) {
    try {
      html = await readFile(cachedHtmlPath, "utf8");
    } catch {
      html = null;
    }
  }

  if (!html) {
    html = await fetchText(toolkitUrl(toolkit));
    await writeFile(cachedHtmlPath, html, "utf8");
  }

  const payload = parseToolkitPayload(html, toolkit);
  await writeFile(cachedToolkitPath, JSON.stringify(payload, null, 2), "utf8");
  return payload;
}

export async function loadToolkits(toolkits, options) {
  const entries = await Promise.all(
    toolkits.map(async (toolkit) => [toolkit, await loadToolkit(toolkit, options)])
  );

  return Object.fromEntries(entries);
}
