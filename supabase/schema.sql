-- =====================================================================
--  Gastos de la Bobe: base de datos en Supabase
--
--  Cómo usarlo:
--    1. Cambiá 123456 por tu PIN en la línea marcada abajo (ANTES de correrlo).
--    2. Pegá todo en Supabase → SQL Editor → Run.
--  Se puede volver a correr sin perder datos (por ejemplo, para cambiar el PIN).
--
--  Seguridad: nadie puede leer ni escribir las tablas directamente.
--  La app solo usa las funciones app_* de abajo, y cada una pide el PIN.
-- =====================================================================

-- >>>>>>>>>>  CAMBIÁ 123456 POR TU PIN (6 números o más)  <<<<<<<<<<
select set_config('app.pin_nuevo', '123456', false);

create extension if not exists pgcrypto with schema extensions;

do $$ begin
  if current_setting('app.pin_nuevo') = '123456' or length(current_setting('app.pin_nuevo')) < 4 then
    raise exception 'Cambiá el PIN en la primera línea del script antes de correrlo.';
  end if;
end $$;

-- ---------- Tablas ----------
create table if not exists public.gastos (
  id          uuid primary key default gen_random_uuid(),
  fecha       date not null,
  monto       numeric(14,2) not null check (monto > 0),
  categoria   text not null default 'Otros',
  descripcion text not null default '',
  dolar       numeric(12,4) not null check (dolar > 0),
  fecha_dolar date,
  total_usd   numeric(14,2) not null,
  tia_usd     numeric(14,2) not null,
  creado      timestamptz not null default now(),
  actualizado timestamptz not null default now()
);

create table if not exists public.pagos (
  id          uuid primary key default gen_random_uuid(),
  fecha       date not null,
  usd         numeric(14,2) not null check (usd > 0),
  nota        text not null default '',
  creado      timestamptz not null default now(),
  actualizado timestamptz not null default now()
);

create table if not exists public.app_config (clave text primary key, valor text not null);
create table if not exists public.pin_fallos (ts timestamptz not null default now());

-- Cerrar las tablas: RLS activado y sin políticas = nadie entra directo.
alter table public.gastos     enable row level security;
alter table public.pagos      enable row level security;
alter table public.app_config enable row level security;
alter table public.pin_fallos enable row level security;
revoke all on public.gastos, public.pagos, public.app_config, public.pin_fallos from anon, authenticated;

-- Guardar el PIN (solo su hash, nunca el PIN en texto).
insert into public.app_config (clave, valor)
values ('pin', extensions.crypt(current_setting('app.pin_nuevo'), extensions.gen_salt('bf')))
on conflict (clave) do update set valor = excluded.valor;
delete from public.pin_fallos;

-- ---------- Control del PIN (interno) ----------
-- Devuelve null si el PIN está bien, o un error en texto. Tras 20 fallos en 15 minutos, bloquea un rato.
create or replace function public._pin_error(p_pin text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare h text; n int;
begin
  select count(*) into n from pin_fallos where ts > now() - interval '15 minutes';
  if n >= 20 then return 'BLOQUEADO'; end if;
  select valor into h from app_config where clave = 'pin';
  if h is null or extensions.crypt(coalesce(p_pin, ''), h) <> h then
    insert into pin_fallos default values;
    delete from pin_fallos where ts < now() - interval '1 day';
    perform pg_sleep(0.4);
    return 'PIN_INVALIDO';
  end if;
  return null;
end $$;
revoke execute on function public._pin_error(text) from public, anon, authenticated;

create or replace function public._gasto_json(g public.gastos)
returns jsonb language sql immutable as $$
  select jsonb_build_object('id', g.id, 'fecha', to_char(g.fecha, 'YYYY-MM-DD'), 'monto', g.monto::float8,
    'categoria', g.categoria, 'descripcion', g.descripcion, 'dolar', g.dolar::float8,
    'fechaDolar', coalesce(to_char(g.fecha_dolar, 'YYYY-MM-DD'), to_char(g.fecha, 'YYYY-MM-DD')),
    'totalUsd', g.total_usd::float8, 'tiaUsd', g.tia_usd::float8)
$$;
create or replace function public._pago_json(p public.pagos)
returns jsonb language sql immutable as $$
  select jsonb_build_object('id', p.id, 'fecha', to_char(p.fecha, 'YYYY-MM-DD'), 'usd', p.usd::float8, 'nota', p.nota)
$$;
revoke execute on function public._gasto_json(public.gastos), public._pago_json(public.pagos) from public, anon, authenticated;

-- ---------- Funciones que usa la app ----------
create or replace function public.app_datos(p_pin text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare e text := _pin_error(p_pin);
begin
  if e is not null then return jsonb_build_object('error', e); end if;
  return jsonb_build_object(
    'gastos', coalesce((select jsonb_agg(_gasto_json(g) order by g.fecha) from gastos g), '[]'::jsonb),
    'pagos',  coalesce((select jsonb_agg(_pago_json(p)  order by p.fecha) from pagos p),  '[]'::jsonb));
end $$;

create or replace function public.app_guardar_gasto(p_pin text, g jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare e text := _pin_error(p_pin); m numeric; d numeric; f date; t numeric; r gastos;
begin
  if e is not null then return jsonb_build_object('error', e); end if;
  m := round((g->>'monto')::numeric, 2); d := (g->>'dolar')::numeric; f := (g->>'fecha')::date;
  if m is null or m <= 0 then return jsonb_build_object('error', 'El monto tiene que ser mayor a cero.'); end if;
  if d is null or d <= 0 then return jsonb_build_object('error', 'Falta el valor del dólar.'); end if;
  if f is null or f > current_date + 1 then return jsonb_build_object('error', 'Fecha inválida.'); end if;
  t := round(m / d, 2);
  if coalesce(g->>'id', '') = '' then
    insert into gastos (fecha, monto, categoria, descripcion, dolar, fecha_dolar, total_usd, tia_usd)
    values (f, m, left(coalesce(g->>'categoria', 'Otros'), 40), left(coalesce(g->>'descripcion', ''), 200), d,
            coalesce(nullif(g->>'fechaDolar', '')::date, f), t, round(t / 2, 2))
    returning * into r;
  else
    update gastos set fecha = f, monto = m, categoria = left(coalesce(g->>'categoria', 'Otros'), 40),
      descripcion = left(coalesce(g->>'descripcion', ''), 200), dolar = d,
      fecha_dolar = coalesce(nullif(g->>'fechaDolar', '')::date, f), total_usd = t, tia_usd = round(t / 2, 2),
      actualizado = now()
    where id = (g->>'id')::uuid returning * into r;
    if r.id is null then return jsonb_build_object('error', 'No encontré ese gasto.'); end if;
  end if;
  return _gasto_json(r);
end $$;

create or replace function public.app_borrar_gasto(p_pin text, p_id uuid)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare e text := _pin_error(p_pin);
begin
  if e is not null then return jsonb_build_object('error', e); end if;
  delete from gastos where id = p_id;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.app_guardar_pago(p_pin text, p jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare e text := _pin_error(p_pin); u numeric; f date; r pagos;
begin
  if e is not null then return jsonb_build_object('error', e); end if;
  u := round((p->>'usd')::numeric, 2); f := (p->>'fecha')::date;
  if u is null or u <= 0 then return jsonb_build_object('error', 'El pago tiene que ser mayor a cero.'); end if;
  if f is null or f > current_date + 1 then return jsonb_build_object('error', 'Fecha inválida.'); end if;
  if coalesce(p->>'id', '') = '' then
    insert into pagos (fecha, usd, nota) values (f, u, left(coalesce(p->>'nota', ''), 200)) returning * into r;
  else
    update pagos set fecha = f, usd = u, nota = left(coalesce(p->>'nota', ''), 200), actualizado = now()
    where id = (p->>'id')::uuid returning * into r;
    if r.id is null then return jsonb_build_object('error', 'No encontré ese pago.'); end if;
  end if;
  return _pago_json(r);
end $$;

create or replace function public.app_borrar_pago(p_pin text, p_id uuid)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare e text := _pin_error(p_pin);
begin
  if e is not null then return jsonb_build_object('error', e); end if;
  delete from pagos where id = p_id;
  return jsonb_build_object('ok', true);
end $$;

revoke execute on function public.app_datos(text), public.app_guardar_gasto(text, jsonb), public.app_borrar_gasto(text, uuid),
  public.app_guardar_pago(text, jsonb), public.app_borrar_pago(text, uuid) from public;
grant execute on function public.app_datos(text), public.app_guardar_gasto(text, jsonb), public.app_borrar_gasto(text, uuid),
  public.app_guardar_pago(text, jsonb), public.app_borrar_pago(text, uuid) to anon, authenticated;

select 'Listo: base creada y PIN guardado.' as resultado;
