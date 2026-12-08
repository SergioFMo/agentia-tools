#!/usr/bin/env python3
"""
Agentia Tools — servicio local de embeddings (compatible con la API de OpenRouter).

Por qué existe: para que el runtime de producción (/api/recommend) genere queries
con el MISMO modelo que los vectores guardados (BAAI/bge-m3, 1024 dims), sin
depender de OpenRouter (saldo 0) ni de MiniMax (rate limit RPM).

Uso:
  /tmp/agentia-embed/.venv/bin/python /tmp/agentia-embed/embed_server.py --port 8931

Endpoint: POST /api/v1/embeddings
  {"model":"BAAI/bge-m3","input":"texto" | ["t1","t2"], "encoding_format":"float", "dimensions":1024}
  -> {"data":[{"embedding":[...],"index":0}], "model":"BAAI/bge-m3"}

Desde el frontend (Vercel) se llama con EMBEDDING_API_BASE_URL apuntando a este
servicio via Tailscale. Alternativa autoalojada: desplegar el mismo script en
Fly.io / Railway / un VPS y apuntar allí.
"""
import argparse, json, os, secrets, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from sentence_transformers import SentenceTransformer

MODEL_NAME = "BAAI/bge-m3"
TARGET_DIMS = 1024
_model = None

# Token de API. Si no existe el fichero, el servidor arranca SIN protección
# (útil en local) pero avisa por stderr.
TOKEN_FILE = os.path.expanduser(
    os.environ.get("EMBED_TOKEN_FILE", "~/.local/share/agentia-embeddings/token.txt"))


def load_token():
    try:
        with open(TOKEN_FILE) as fh:
            tok = fh.read().strip()
        return tok or None
    except FileNotFoundError:
        return None


TOKEN = load_token()


def token_matches(candidate: str) -> bool:
    """Comparación en tiempo constante para no filtrar el token por timing."""
    if not TOKEN or not candidate:
        return False
    return secrets.compare_digest(candidate, TOKEN)


def get_model():
    global _model
    if _model is None:
        t0 = time.time()
        _model = SentenceTransformer(MODEL_NAME, trust_remote_code=True)
        print(f"[embed-server] modelo cargado en {time.time()-t0:.1f}s", flush=True)
    return _model


class Handler(BaseHTTPRequestHandler):
    def _json(self, code, payload):
        body = json.dumps(payload).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self._json(204, {})

    def _authorized(self) -> bool:
        """Valida el header Authorization: Bearer <token>.

        Acepta también `x-api-key` por compatibilidad con clientes de embeddings
        que no usan Authorization.
        """
        if not TOKEN:
            return True  # sin token configurado -> endpoint abierto (modo local)
        auth = self.headers.get("Authorization", "")
        candidate = ""
        if auth.lower().startswith("bearer "):
            candidate = auth[7:].strip()
        if not candidate:
            candidate = self.headers.get("x-api-key", "").strip()
        return token_matches(candidate)

    def _unauthorized(self):
        self._json(401, {"error": {"message": "invalid or missing API key",
                                   "type": "invalid_request_error"}})

    def do_GET(self):
        if self.path.rstrip("/") in ("/health", ""):
            self._json(200, {"status": "ok", "model": MODEL_NAME, "dims": TARGET_DIMS})
        else:
            self._json(404, {"error": "not found"})

    def do_POST(self):
        if not self.path.startswith("/api/v1/embeddings"):
            self._json(404, {"error": "not found"})
            return
        if not self._authorized():
            self._unauthorized()
            return
        try:
            length = int(self.headers.get("Content-Length", 0))
            raw = self.rfile.read(length) if length else b"{}"
            req = json.loads(raw.decode() or "{}")
            texts = req.get("input", "")
            if isinstance(texts, str):
                texts = [texts]
            if not texts:
                self._json(400, {"error": {"message": "input required",
                                           "type": "invalid_request_error"}})
                return
            # Un input vacío (o solo espacios) generaría el embedding de la
            # cadena "", que es SEMANTICAMENTE VACÍO pero numéricamente
            # válido: el cliente recibiría un vector y no sabría que la query
            # real no se procesó. Se rechaza explícitamente para que el fallo
            # sea ruidoso.
            if all((not isinstance(t, str)) or not t.strip() for t in texts):
                self._json(400, {"error": {"message": "input must not be empty",
                                           "type": "invalid_request_error"}})
                return

            model = get_model()
            vecs = model.encode(texts, batch_size=8, normalize_embeddings=True,
                                show_progress_bar=False)

            data = []
            for i, v in enumerate(vecs):
                vec = [float(x) for x in v]
                if len(vec) != TARGET_DIMS:
                    vec = (vec + [0.0] * TARGET_DIMS)[:TARGET_DIMS]
                data.append({"object": "embedding", "embedding": vec, "index": i})

            self._json(200, {"object": "list", "data": data, "model": MODEL_NAME,
                             "usage": {"prompt_tokens": 0, "total_tokens": 0}})
        except Exception as e:
            self._json(500, {"error": {"message": str(e)[:300]}})

    def log_message(self, fmt, *args):
        print(f"[embed-server] {fmt % args}", flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8931)
    ap.add_argument("--host", default="0.0.0.0")
    ap.add_argument("--no-auth", action="store_true",
                    help="desactiva la autenticacion (solo para uso local)")
    args = ap.parse_args()

    global TOKEN
    if args.no_auth:
        TOKEN = None
        print("[embed-server] AUTENTICACION DESACTIVADA (--no-auth)", flush=True)
    elif TOKEN:
        print(f"[embed-server] autenticacion por token activa ({TOKEN_FILE})", flush=True)
    else:
        print(f"[embed-server] AVISO: no hay token en {TOKEN_FILE} -> endpoint ABIERTO",
              flush=True)

    print(f"[embed-server] arrancando en {args.host}:{args.port} (modelo {MODEL_NAME})", flush=True)
    get_model()
    ThreadingHTTPServer((args.host, args.port), Handler).serve_forever()


if __name__ == "__main__":
    main()
