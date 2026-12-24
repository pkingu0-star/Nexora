begin;
create table public.nx8_pilots (
  owner_hash text primary key,
  star uuid unique default gen_random_uuid() not null,
  alias text not null default '' check (alias ~ '^[[:alnum:] _-]{0,16}$'),
  planet text not null default '' check (planet ~ '^[[:alnum:] _-]{0,18}$'),
  hue smallint not null default 170 check (hue between 0 and 359),
  region text not null default '' check (region ~ '^([A-Z]{2})?$'),
  born timestamptz not null default now(),
  seen timestamptz not null default now(),
  claimed date,
  days int not null default 0,
  best int not null default 0 check (best between 0 and 15000)
);
alter table public.nx8_pilots enable row level security;
revoke all on public.nx8_pilots from public, anon, authenticated;
create function public.nx8(token uuid, op text, label text default '', world text default '', color int default 170, country text default '', score int default 0, target uuid default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  h text := encode(sha256(convert_to(token::text,'UTF8')),'hex');
  today date := (now() at time zone 'UTC')::date;
  me public.nx8_pilots;
begin
  if token is null or op is null or op not in ('join','save','claim','pulse','score','view') then raise exception 'Invalid request'; end if;
  if op='join' then
    perform pg_advisory_xact_lock(842194);
    if (select count(*) from public.nx8_pilots where born>now()-interval '1 minute')>=25 then raise exception 'Try later'; end if;
    insert into public.nx8_pilots(owner_hash) values(h) on conflict do nothing;
  end if;
  if op='save' then
    update public.nx8_pilots set alias=trim(label),planet=trim(world),hue=color,region=country,seen=now() where owner_hash=h;
  elsif op='claim' then
    update public.nx8_pilots set claimed=today, days=days+1 where owner_hash=h and claimed is distinct from today;
  elsif op='score' then
    update public.nx8_pilots set best=score where owner_hash=h and score>best;
  elsif op='pulse' then
    update public.nx8_pilots set seen=now() where owner_hash=h and seen<now()-interval '20 seconds';
  end if;
  select * into me from public.nx8_pilots where owner_hash=h;
  return jsonb_build_object('me',to_jsonb(me)-'owner_hash','today',today,
    'total',(select count(*) from public.nx8_pilots),
    'pilots',(select coalesce(jsonb_agg(to_jsonb(p)), '[]'::jsonb) from
      (select star,alias,planet,hue,born,days,best,seen>now()-interval '75 seconds' as online,
       case when seen>now()-interval '75 seconds' then region else '' end as region
       from public.nx8_pilots order by (star=target) desc nulls last,(owner_hash=h) desc,(seen>now()-interval '75 seconds') desc,best desc,born limit 300) p),
    'leaders',(select coalesce(jsonb_agg(to_jsonb(l)), '[]'::jsonb) from
      (select star,alias,best from public.nx8_pilots where best>0 order by best desc,born limit 20) l));
end $$;
revoke all on function public.nx8(uuid,text,text,text,int,text,int,uuid) from public;
grant execute on function public.nx8(uuid,text,text,text,int,text,int,uuid) to anon;
commit;
