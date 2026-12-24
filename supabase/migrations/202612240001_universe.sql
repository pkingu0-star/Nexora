create table public.nexora_worlds(
 domain text primary key, explorer text not null, discovered timestamptz default now(),
 hue int, energy int default 0, missing_since timestamptz, dead boolean default false,
 updated timestamptz default now()
);
create table public.nexora_events(
 id bigint generated always as identity primary key, domain text, kind text, at timestamptz default now()
);
create table public.nexora_limits(client text primary key, hits int, started timestamptz);
alter table public.nexora_worlds enable row level security;
alter table public.nexora_events enable row level security;
alter table public.nexora_limits enable row level security;
revoke all on public.nexora_worlds,public.nexora_events,public.nexora_limits from anon,authenticated;
grant all on public.nexora_worlds,public.nexora_events,public.nexora_limits to service_role;
create function public.nexora_change(d text, op text, visitor text, color int, client_id text)
returns void language plpgsql set search_path=public as $$
declare hits_now int; w nexora_worlds; event_name text;
begin
 insert into nexora_limits values(client_id,1,now()) on conflict(client) do update set
 hits=case when nexora_limits.started < now()-interval '1 minute' then 1 else nexora_limits.hits+1 end,
 started=case when nexora_limits.started < now()-interval '1 minute' then now() else nexora_limits.started end
 returning hits into hits_now;
 if hits_now>20 then raise exception 'Slow down'; end if;
 delete from nexora_limits where started<now()-interval '1 day';
 insert into nexora_worlds(domain,explorer) values(d,visitor) on conflict do nothing;
 if found then insert into nexora_events(domain,kind) values(d,'Discovery'); end if;
 select * into w from nexora_worlds where domain=d for update;
 if op='energy' and not w.dead then
  update nexora_worlds set energy=energy+1,updated=now() where domain=d;
  event_name:=case when (w.energy+1)%12=0 then 'Supernova' else 'Energy pulse' end;
 elsif op='color' then
  update nexora_worlds set hue=color,updated=now() where domain=d;
  event_name:='Owner changed spectrum';
 elsif op='missing' then
  update nexora_worlds set missing_since=coalesce(missing_since,now()),updated=now() where domain=d;
  if not w.dead and w.missing_since<=now()-interval '24 hours' then
   update nexora_worlds set dead=true where domain=d;
   event_name:='Black hole';
  elsif w.missing_since is null then event_name:='Signal lost'; end if;
 elsif op='online' and w.missing_since is not null then
  update nexora_worlds set dead=false,missing_since=null,updated=now() where domain=d;
  event_name:='Signal restored';
 end if;
 if event_name is not null then insert into nexora_events(domain,kind) values(d,event_name); end if;
end $$;
revoke execute on function public.nexora_change(text,text,text,int,text) from public,anon,authenticated;
grant execute on function public.nexora_change(text,text,text,int,text) to service_role;
