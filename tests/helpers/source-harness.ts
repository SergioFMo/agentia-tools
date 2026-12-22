/**
 * Test harness helpers.
 *
 * These helpers let the Playwright suite exercise the REAL production code
 * (src/app/api/recommend/route.ts and src/app/(main)/herramientas/page.tsx)
 * without importing the whole Next.js app (which would pull in Supabase,
 * next/headers, cookies, etc.) and without modifying a single line of src/.
 *
 * Strategy:
 *   1. Read the production source file.
 *   2. Slice out the function under test (brace-aware extraction).
 *   3. Transpile it with the TypeScript compiler API (already a devDependency).
 *   4. Evaluate it in a sandbox with the network/DB collaborators injected.
 *
 * The result is a behavioural test of the shipped code: if someone deletes the
 * `Content-Length` header or reverts the catalog pagination to two fixed
 * ranges, these tests fail.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as http from 'node:http';
import ts from 'typescript';

/* -------------------------------------------------------------------------- */
/* Paths                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Absolute path of the repository root.
 *
 * Walks up from the test file until it finds the directory that holds
 * `src/app/api/recommend/route.ts`, so it does not depend on the current
 * working directory nor on where the test file lives.
 */
export function repoRootFromTestInfo(testInfo: { file: string }): string {
  let dir = path.dirname(testInfo.file);
  for (;;) {
    if (fs.existsSync(path.join(dir, 'src/app/api/recommend/route.ts'))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) {
      throw new Error(`Could not locate the repository root from ${testInfo.file}`);
    }
    dir = parent;
  }
}

/* -------------------------------------------------------------------------- */
/* Source extraction                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Slice a top-level block (function/const) out of a TS source file.
 * The marker must be unique enough to identify the block start; the end is
 * found by brace matching that skips comments, string literals and template
 * literals.
 */
export function extractBlock(source: string, marker: string, label: string): string {
  const start = source.indexOf(marker);
  if (start === -1) {
    throw new Error(`Could not find "${label}" (marker: ${marker}) in the source file`);
  }

  const open = source.indexOf('{', start + marker.length);
  if (open === -1) {
    throw new Error(`Could not find the opening brace of "${label}"`);
  }

  let depth = 0;
  let i = open;
  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1];

    // line comment
    if (ch === '/' && next === '/') {
      const nl = source.indexOf('\n', i);
      if (nl === -1) break;
      i = nl + 1;
      continue;
    }
    // block comment
    if (ch === '/' && next === '*') {
      const end = source.indexOf('*/', i);
      if (end === -1) break;
      i = end + 2;
      continue;
    }
    // string / template literal
    if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch;
      i++;
      while (i < source.length) {
        if (source[i] === '\\') {
          i += 2;
          continue;
        }
        if (source[i] === quote) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return source.slice(start, i + 1);
    }
    i++;
  }

  throw new Error(`Unbalanced braces while extracting "${label}"`);
}

/** Read a string constant declared at module level, e.g. `const X = '...'`. */
export function extractStringConst(source: string, name: string): string {
  const match = new RegExp(`(?:const|let)\\s+${name}\\s*=\\s*(['"\`])([\\s\\S]*?)\\1`).exec(source);
  if (!match) {
    throw new Error(`Could not find the string constant "${name}"`);
  }
  return match[2];
}

/* -------------------------------------------------------------------------- */
/* Transpile + evaluate                                                       */
/* -------------------------------------------------------------------------- */

export function transpileTs(source: string, fileName: string): string {
  const output = ts.transpileModule(source, {
    fileName,
    compilerOptions: {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.CommonJS,
      isolatedModules: true,
      esModuleInterop: true,
    },
  });
  return output.outputText;
}

/**
 * Evaluate a TS snippet with injected dependencies and return the named
 * bindings. The snippet must not contain import/export statements.
 */
export function evalTs<T extends object>(
  source: string,
  deps: Record<string, unknown>,
  bindings: string[],
  fileName: string,
): T {
  const js = transpileTs(source, fileName);
  const depNames = Object.keys(deps);
  const factory = new Function(...depNames, `${js}\nreturn { ${bindings.join(', ')} };`);
  return factory(...depNames.map((name) => deps[name])) as T;
}

/* -------------------------------------------------------------------------- */
/* Fake embeddings service                                                    */
/* -------------------------------------------------------------------------- */

export type EmbeddingScenario = 'ok' | 'oversized' | 'short' | 'error';

export interface RecordedEmbeddingRequest {
  method: string;
  url: string;
  rawBody: string;
  contentLengthHeader: string | undefined;
  transferEncoding: string | undefined;
  /** Body as scripts/embeddings/embed_server.py would read it (Content-Length bytes). */
  serverVisibleBody: string;
  /** The `input` field the python service would have embedded. */
  serverVisibleInput: string;
  /** True when the python service would have answered 400 "input must not be empty". */
  emptyInputRejected: boolean;
}

export interface FakeEmbeddingServer {
  baseUrl: string;
  requests: RecordedEmbeddingRequest[];
  close(): Promise<void>;
}

function hashString(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** Deterministic pseudo-embedding: same text -> same vector, different text -> different vector. */
function makeVector(text: string, dims: number): number[] {
  let state = hashString(text) || 1;
  const out: number[] = [];
  for (let i = 0; i < dims; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    out.push((state / 0xffffffff) * 2 - 1);
  }
  return out;
}

/**
 * Fake OpenAI-compatible embeddings endpoint.
 *
 * It reproduces the *exact* semantics of the real local service
 * (scripts/embeddings/embed_server.py):
 *   - the body is read using `Content-Length` only, so a chunked request
 *     (no Content-Length) makes the service read an EMPTY body -> the
 *     historical bug where every query produced the embedding of "".
 *   - an empty input is rejected with 400.
 */
export async function startFakeEmbeddingServer(
  opts: { scenario?: EmbeddingScenario; dims?: number } = {},
): Promise<FakeEmbeddingServer> {
  const scenario = opts.scenario ?? 'ok';
  const requests: RecordedEmbeddingRequest[] = [];

  const server = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      const rawBody = Buffer.concat(chunks).toString('utf8');
      const contentLengthHeader = req.headers['content-length'];
      const transferEncoding = req.headers['transfer-encoding'];

      // embed_server.py: `length = int(self.headers.get("Content-Length", 0));
      //                   raw = self.rfile.read(length) if length else b"{}"`
      const length = Number(contentLengthHeader ?? 0);
      const serverVisibleBody =
        length > 0 ? Buffer.from(rawBody, 'utf8').subarray(0, length).toString('utf8') : '{}';

      let parsed: { input?: unknown } = {};
      try {
        parsed = JSON.parse(serverVisibleBody || '{}');
      } catch {
        parsed = {};
      }
      const input = typeof parsed.input === 'string' ? parsed.input : '';
      const emptyInputRejected = input.trim().length === 0;

      requests.push({
        method: req.method ?? '',
        url: req.url ?? '',
        rawBody,
        contentLengthHeader,
        transferEncoding,
        serverVisibleBody,
        serverVisibleInput: input,
        emptyInputRejected,
      });

      const send = (status: number, payload: unknown) => {
        const body = JSON.stringify(payload);
        res.writeHead(status, { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) });
        res.end(body);
      };

      if (scenario === 'error') {
        send(500, { error: { message: 'embedding service exploded' } });
        return;
      }
      if (emptyInputRejected) {
        send(400, { error: { message: 'input must not be empty', type: 'invalid_request_error' } });
        return;
      }

      const dims =
        scenario === 'oversized' ? (opts.dims ?? 4096) : scenario === 'short' ? (opts.dims ?? 768) : (opts.dims ?? 1024);
      send(200, {
        object: 'list',
        data: [{ object: 'embedding', embedding: makeVector(input, dims), index: 0 }],
        model: 'BAAI/bge-m3',
        usage: { prompt_tokens: 0, total_tokens: 0 },
      });
    });
  });

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const port = typeof address === 'object' && address !== null ? address.port : 0;

  return {
    baseUrl: `http://127.0.0.1:${port}`,
    requests,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}

/* -------------------------------------------------------------------------- */
/* The real embeddings client                                                 */
/* -------------------------------------------------------------------------- */

export interface EmbeddingClient {
  /** The genuine generateEmbeddingRaw() taken from src/app/api/recommend/route.ts. */
  generateEmbeddingRaw(text: string): Promise<number[]>;
  /** The source slice that was evaluated (used for static regression checks). */
  source: string;
}

/**
 * Load the real `generateEmbeddingRaw()` from the recommend route and bind it
 * to a local base URL.
 *
 * `https.request` is replaced by an equivalent `http.request` (same options,
 * same headers, same body semantics) so the test can talk to a local fake
 * service without TLS. Chunked-vs-Content-Length behaviour is identical:
 * node falls back to `Transfer-Encoding: chunked` when no Content-Length is
 * given and a body is written.
 */
export function createEmbeddingClient(
  rootDir: string,
  opts: { baseUrl: string; model?: string; apiKey?: string; openRouterApiKey?: string },
): EmbeddingClient {
  const file = path.join(rootDir, 'src/app/api/recommend/route.ts');
  const source = fs.readFileSync(file, 'utf8');
  const block = extractBlock(source, 'function generateEmbeddingRaw', 'generateEmbeddingRaw()');

  const httpsStub = {
    request(url: string | URL, options: http.RequestOptions, callback?: (res: http.IncomingMessage) => void) {
      const target = new URL(String(url));
      target.protocol = 'http:';
      return http.request(target, options, callback);
    },
  };

  const evaluated = evalTs<{ generateEmbeddingRaw: (text: string) => Promise<number[]> }>(
    block,
    {
      https: httpsStub,
      Buffer,
      EMBEDDING_API_BASE: opts.baseUrl,
      EMBEDDING_API_KEY: opts.apiKey ?? '',
      EMBEDDING_API_MODEL: opts.model ?? 'BAAI/bge-m3',
      EMBEDDING_DIMENSIONS: 1024,
      OPENROUTER_API_KEY: opts.openRouterApiKey ?? '',
      EMBEDDING_MODEL: 'qwen/qwen3-embedding-8b',
      console,
    },
    ['generateEmbeddingRaw'],
    'src/app/api/recommend/route.ts',
  );

  return { generateEmbeddingRaw: evaluated.generateEmbeddingRaw, source: block };
}

/* -------------------------------------------------------------------------- */
/* Fake Supabase (catalog pagination)                                         */
/* -------------------------------------------------------------------------- */

export interface FakeSupabaseCall {
  table: string;
  columns: string;
  orders: string[];
  ranges: Array<[number, number]>;
}

export interface FakeSupabase {
  client: unknown;
  calls: FakeSupabaseCall[];
  rows: Array<Record<string, unknown>>;
}

export function createFakeSupabase(totalRows: number): FakeSupabase {
  const calls: FakeSupabaseCall[] = [];
  const rows: Array<Record<string, unknown>> = Array.from({ length: totalRows }, (_, i) => ({
    id: `tool-${String(i).padStart(4, '0')}`,
    slug: `tool-${i}`,
    name: `Tool ${i}`,
    tagline: `Tagline ${i}`,
    tagline_es: `Titular ${i}`,
    logo_url: null,
    pricing_type: 'free',
    upvotes: i,
    is_featured: i < 5,
    category: 'writing',
  }));

  const client = {
    from(table: string) {
      const call: FakeSupabaseCall = { table, columns: '', orders: [], ranges: [] };
      calls.push(call);
      const builder = {
        select(columns: string) {
          call.columns = columns;
          return builder;
        },
        order(column: string) {
          call.orders.push(column);
          return builder;
        },
        range(from: number, to: number) {
          call.ranges.push([from, to]);
          return Promise.resolve({ data: rows.slice(from, to + 1), error: null });
        },
      };
      return builder;
    },
  };

  return { client, calls, rows };
}

/**
 * Load the real `getTools()` from the catalog page and bind it to a fake
 * Supabase client so the batching behaviour can be observed.
 */
export function loadCatalogFetcher(rootDir: string, fake: FakeSupabase): () => Promise<Array<Record<string, unknown>>> {
  const file = path.join(rootDir, 'src/app/(main)/herramientas/page.tsx');
  const source = fs.readFileSync(file, 'utf8');
  const block = extractBlock(source, 'async function getTools', 'getTools()');
  const toolColumns = extractStringConst(source, 'TOOL_COLUMNS');

  const evaluated = evalTs<{ getTools: () => Promise<Array<Record<string, unknown>>> }>(
    `const TOOL_COLUMNS = ${JSON.stringify(toolColumns)};\n${block}`,
    {
      createClient: () => fake.client,
      process,
      console,
      Buffer,
    },
    ['getTools'],
    'src/app/(main)/herramientas/page.tsx',
  );

  return evaluated.getTools;
}
