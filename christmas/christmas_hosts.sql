-- Additive only. Creates christmas_hosts and two public RPCs for the
-- Christmas Eve host signup / waitlist at https://narr0wapp.com/christmas/
-- Does not alter any existing tables, functions, or policies.

create table if not exists public.christmas_hosts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null,
  name text,
  email text not null,
  city text,
  region text,
  country text,
  expected_people integer,
  consent_updates boolean not null default true,
  constraint christmas_hosts_kind_check
    check (kind in ('host', 'waitlist')),
  constraint christmas_hosts_expected_people_check
    check (
      (kind = 'host' and expected_people between 1 and 30)
      or (kind = 'waitlist' and expected_people is null)
    ),
  constraint christmas_hosts_host_fields_check
    check (
      (
        kind = 'host'
        and name is not null and char_length(trim(name)) > 0
        and city is not null and char_length(trim(city)) > 0
      )
      or kind = 'waitlist'
    )
);

comment on table public.christmas_hosts is
  'Christmas Eve 2026 host signup and waitlist. Public reads go through christmas_eve_count(); writes through join_christmas_eve().';
comment on column public.christmas_hosts.region is
  'Optional state or region. The public form only requires city for hosts.';
comment on column public.christmas_hosts.expected_people is
  'Expected people in the room, including the host. Hosts only, 1–30.';

create unique index if not exists christmas_hosts_email_kind_key
  on public.christmas_hosts (lower(email), kind);

alter table public.christmas_hosts enable row level security;

-- Default privileges in this project grant ALL to anon/authenticated.
-- The public must not read or write rows directly; no SELECT policy is created.
revoke all on table public.christmas_hosts from public, anon, authenticated;
grant all on table public.christmas_hosts to postgres, service_role;

create or replace function public.join_christmas_eve(
  p_kind text,
  p_email text,
  p_name text default null,
  p_city text default null,
  p_region text default null,
  p_country text default null,
  p_expected_people integer default null,
  p_consent_updates boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_kind text;
  v_email text;
  v_name text;
  v_city text;
  v_region text;
  v_country text;
  v_people integer;
begin
  v_kind := lower(trim(p_kind));
  if v_kind is null or v_kind not in ('host', 'waitlist') then
    raise exception 'Choose host or waitlist.' using errcode = '22023';
  end if;

  v_email := lower(trim(p_email));
  if v_email is null
     or char_length(v_email) < 3
     or char_length(v_email) > 254
     or v_email !~* '^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$' then
    raise exception 'Please enter a valid email address.' using errcode = '22023';
  end if;

  v_name := nullif(regexp_replace(trim(coalesce(p_name, '')), '\s+', ' ', 'g'), '');
  v_city := nullif(regexp_replace(trim(coalesce(p_city, '')), '\s+', ' ', 'g'), '');
  v_region := nullif(regexp_replace(trim(coalesce(p_region, '')), '\s+', ' ', 'g'), '');
  v_country := nullif(regexp_replace(trim(coalesce(p_country, '')), '\s+', ' ', 'g'), '');

  if v_name is not null and char_length(v_name) > 80 then
    raise exception 'Name is too long.' using errcode = '22023';
  end if;
  if v_city is not null and char_length(v_city) > 80 then
    raise exception 'City is too long.' using errcode = '22023';
  end if;
  if v_region is not null and char_length(v_region) > 80 then
    raise exception 'Region is too long.' using errcode = '22023';
  end if;
  if v_country is not null and char_length(v_country) > 80 then
    raise exception 'Country is too long.' using errcode = '22023';
  end if;

  if v_kind = 'host' then
    if v_name is null then
      raise exception 'Please enter your name.' using errcode = '22023';
    end if;
    if v_city is null then
      raise exception 'Please enter your city.' using errcode = '22023';
    end if;
    v_people := p_expected_people;
    if v_people is null or v_people < 1 or v_people > 30 then
      raise exception 'How many people? Enter a number from 1 to 30.' using errcode = '22023';
    end if;
  else
    v_people := null;
  end if;

  insert into public.christmas_hosts (
    kind, name, email, city, region, country, expected_people, consent_updates
  ) values (
    v_kind, v_name, v_email, v_city, v_region, v_country, v_people,
    coalesce(p_consent_updates, true)
  )
  on conflict ((lower(email)), kind) do update set
    name = excluded.name,
    city = excluded.city,
    region = excluded.region,
    country = excluded.country,
    expected_people = excluded.expected_people,
    consent_updates = excluded.consent_updates;

  return jsonb_build_object('ok', true, 'kind', v_kind);
end;
$$;

comment on function public.join_christmas_eve(text, text, text, text, text, text, integer, boolean) is
  'Public signup for Christmas Eve: upserts a host or waitlist row after validating input. Does not return personal data.';

create or replace function public.christmas_eve_count()
returns jsonb
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select jsonb_build_object(
    'rooms', (
      select count(*)::integer
      from public.christmas_hosts
      where kind = 'host'
    ),
    'readers', (
      select coalesce(sum(expected_people), 0)::integer
      from public.christmas_hosts
      where kind = 'host'
    ),
    'waitlist', (
      select count(*)::integer
      from public.christmas_hosts
      where kind = 'waitlist'
    ),
    'cities', (
      select coalesce(jsonb_agg(city order by lower(city)), '[]'::jsonb)
      from (
        select distinct on (lower(trim(city))) trim(city) as city
        from public.christmas_hosts
        where kind = 'host'
          and city is not null
          and char_length(trim(city)) > 0
        order by lower(trim(city)), created_at
      ) cities
    )
  );
$$;

comment on function public.christmas_eve_count() is
  'Public totals only: host rooms, expected readers, waitlist count, and distinct host cities. No names or emails.';

revoke all on function public.join_christmas_eve(text, text, text, text, text, text, integer, boolean) from public;
grant execute on function public.join_christmas_eve(text, text, text, text, text, text, integer, boolean) to anon, authenticated;

revoke all on function public.christmas_eve_count() from public;
grant execute on function public.christmas_eve_count() to anon, authenticated;
