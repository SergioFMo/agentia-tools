-- 008: Captura de emails para newsletter
-- Tabla de suscriptores. Acceso SOLO vía service role (API route server-side):
-- RLS activado sin policies = bloqueado para el anon key público.

create table if not exists public.subscribers (
  email text primary key check (position('@' in email) > 1),
  locale text not null default 'es' check (locale in ('es', 'en')),
  confirmed boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.subscribers enable row level security;

-- Sin policies: nadie con anon key puede leer ni escribir.
-- El service role (usado solo en el servidor) bypasea RLS.

create index if not exists subscribers_created_at_idx on public.subscribers (created_at desc);
