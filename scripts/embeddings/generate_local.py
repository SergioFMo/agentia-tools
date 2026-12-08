#!/usr/bin/env python3
"""
Agentia Tools — generador de embeddings LOCAL (self-hosted, sin API, sin coste).

Por qué: OpenRouter exige saldo para modelos de pago (402) y los modelos :free
tienen tope diario (50/día, ya agotado). MiniMax embeddings da rate-limit RPM.
La única vía fiable, gratis e ilimitada es local.

Modelo: BAAI/bge-m3 → 1024 dims nativo (coincide exactamente con la columna
vector(1024) de Supabase) y multilingüe (ES+EN en el mismo vector).

Uso:
  ~/.local/share/agentia-embeddings/.venv/bin/python scripts/embeddings/generate_local.py --regenerate
  ... --only-missing
  ... --limit 20
"""
import argparse, json, math, os, sys, time, urllib.request, urllib.error

SUPABASE_URL = "https://ztyiroctxktfmtpsxwsh.supabase.co"
ENV_PATH = "/Volumes/Synaptia Storage/synaptia-projects-smb/agentia-tools/frontend/.env.local"
MODEL_NAME = "BAAI/bge-m3"
TARGET_DIMS = 1024
BATCH = 8

FIELDS = ("id,name,slug,tagline,description,description_agentia,description_es,"
          "long_description,categories,features,features_es,pros,pros_es,cons,cons_es,"
          "best_for,best_for_agentia,best_for_es,use_cases,pricing_type,price_monthly,price_yearly")


def load_keys():
    keys = {}
    with open(ENV_PATH) as f:
        for line in f:
            for k in ("SUPABASE_SERVICE_ROLE_KEY", "NEXT_PUBLIC_SUPABASE_ANON_KEY"):
                if line.startswith(k + "="):
                    keys[k] = line.split("=", 1)[1].strip().strip('"').strip("'")
    return keys


KEYS = load_keys()
SKEY = KEYS["SUPABASE_SERVICE_ROLE_KEY"]


def api(method, path, body=None, params="", headers_extra=None):
    url = f"{SUPABASE_URL}/rest/v1/{path}{params}"
    data = json.dumps(body).encode() if body is not None else None
    headers = {
        "apikey": SKEY, "Authorization": f"Bearer {SKEY}",
        "Content-Type": "application/json"
    }
    if headers_extra:
        headers.update(headers_extra)
    if method != "GET":
        headers["Prefer"] = "return=representation"
    req = urllib.request.Request(url, data=data, method=method, headers=headers)
    with urllib.request.urlopen(req, timeout=120) as r:
        raw = r.read().decode()
        return json.loads(raw) if raw.strip() else None


PAGE = 1000


def fetch_all(path, params="", page=PAGE):
    """Descarga TODAS las filas usando paginación por rangos.

    PostgREST (Supabase REST) corta la respuesta en 1.000 filas por defecto
    cuando no se envía el header `Range`. Sin esto, el catálogo se truncaba
    en 1.000 de 1.935 herramientas y quedaban 935 sin embedding.
    """
    out = []
    start = 0
    while True:
        chunk = api("GET", path, params=params, headers_extra={"Range": f"{start}-{start + page - 1}"})
        if not chunk:
            break
        out.extend(chunk)
        if len(chunk) < page:
            break
        start += page
        print(f"   … {len(out)} descargadas", flush=True)
    return out


def join_arr(arr, sep=", "):
    return sep.join([str(x) for x in arr if x]) if isinstance(arr, list) else ""


def create_search_text(t):
    """Mismo texto bilingüe que usaba generate-embeddings.cjs (ES + EN)."""
    es = [
        t.get("name"), t.get("tagline"), t.get("description_es"), t.get("long_description"),
        f"Características: {join_arr(t.get('features_es') or t.get('features'))}",
        f"Pros: {join_arr(t.get('pros_es') or t.get('pros'))}",
        f"Contras: {join_arr(t.get('cons_es') or t.get('cons'))}",
        f"Mejor para: {t.get('best_for_es') or t.get('best_for_agentia') or t.get('best_for') or ''}",
        f"Casos de uso: {join_arr(t.get('use_cases'))}",
    ]
    en = [
        t.get("name"), t.get("tagline"), t.get("description_agentia") or t.get("description"),
        t.get("long_description"),
        f"Features: {join_arr(t.get('features_agentia') or t.get('features'))}",
        f"Pros: {join_arr(t.get('pros_agentia') or t.get('pros'))}",
        f"Cons: {join_arr(t.get('cons_agentia') or t.get('cons'))}",
        f"Best for: {t.get('best_for_agentia') or t.get('best_for') or ''}",
        f"Use cases: {join_arr(t.get('use_cases'))}",
    ]
    clean = lambda s: " ".join(str(x) for x in s if x).replace("undefined", "").replace("null", "").strip()
    return f"[ES] {clean(es)} [EN] {clean(en)}"


def normalize(v):
    n = math.sqrt(sum(x * x for x in v)) or 1.0
    return [x / n for x in v]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--regenerate", action="store_true", help="rehacer TODOS los embeddings")
    ap.add_argument("--only-missing", action="store_true", help="solo los que faltan")
    ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--batch", type=int, default=BATCH)
    args = ap.parse_args()

    print("=" * 62)
    print("🧠 AGENTIA TOOLS — EMBEDDINGS LOCALES (BAAI/bge-m3, 1024 dims)")
    print("=" * 62)

    from sentence_transformers import SentenceTransformer
    print(f"\n⏳ Cargando modelo local {MODEL_NAME}...")
    t0 = time.time()
    model = SentenceTransformer(MODEL_NAME, trust_remote_code=True)
    print(f"✅ Modelo cargado en {time.time()-t0:.1f}s")

    if args.regenerate:
        tools = fetch_all("tools", params=f"?select={FIELDS}")
        print("\n🔄 Modo: REGENERAR todos")
    else:
        tools = fetch_all("tools", params=f"?select={FIELDS}&embedding=is.null")
        print("\n🔄 Modo: solo los que FALTAN")

    if args.limit:
        tools = tools[: args.limit]
    print(f"📦 Fichas a procesar: {len(tools)}")

    done = errors = skipped = 0
    t_start = time.time()
    for i in range(0, len(tools), args.batch):
        chunk = tools[i: i + args.batch]
        texts, metas = [], []
        for t in chunk:
            st = create_search_text(t)
            if not st or len(st) < 20:
                skipped += 1
                continue
            texts.append(st)
            metas.append(t)
        if not texts:
            continue

        try:
            vecs = model.encode(texts, batch_size=8, normalize_embeddings=True,
                                show_progress_bar=False)
        except Exception as e:
            print(f"  ❌ encode fallo: {e}")
            errors += len(texts)
            continue

        for t, v in zip(metas, vecs):
            vec = [float(x) for x in v]
            if len(vec) != TARGET_DIMS:
                vec = (vec + [0.0] * TARGET_DIMS)[:TARGET_DIMS]
            try:
                api("PATCH", f"tools?id=eq.{t['id']}",
                    {"embedding": vec, "embedding_model": f"local/{MODEL_NAME}"})
                done += 1
                if done % 25 == 0:
                    print(f"  ✅ {done}/{len(tools)}")
            except Exception as e:
                errors += 1
                print(f"  ❌ {t.get('name')}: {e}")

        el = time.time() - t_start
        rate = done / el if el else 0
        eta = (len(tools) - done) / rate if rate else 0
        print(f"  📊 {done}/{len(tools)} | errores {errors} | {rate:.1f}/s | ETA {eta/60:.1f} min")

    print("\n" + "=" * 62)
    print(f"✅ Generados: {done}")
    print(f"❌ Errores:   {errors}")
    print(f"⏭️  Omitidos:  {skipped}")
    print(f"⏱️  Tiempo:    {time.time()-t_start:.1f}s")
    print("=" * 62)


if __name__ == "__main__":
    main()
