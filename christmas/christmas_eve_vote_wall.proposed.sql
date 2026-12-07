-- Applied as migration christmas_eve_vote_wall (20261207181520).
-- Christmas Eve: January chapter vote + The First Night wall.
-- One fix vs the reviewed draft: setval is skipped when the table is empty,
-- because setval(..., 0) is invalid. Behavior is unchanged: first host is Room #1.
--
-- Rules kept from christmas_hosts:
--   RLS stays on. No public/anon/authenticated table grants.
--   Writes only through join_christmas_eve (SECURITY DEFINER, search_path pinned).
--   Public reads only through christmas_eve_count (extra JSON keys; old clients ignore them).
--
-- After this is applied, flip ENABLE_VOTE_WALL to true in assets/js/christmas.js
-- and bump the ?v= cache query on christmas.js / christmas.css.

begin;

alter table public.christmas_hosts
  add column if not exists next_chapter text,
  add column if not exists on_the_wall boolean not null default false,
  add column if not exists room_n integer;

comment on column public.christmas_hosts.next_chapter is
  'January chapter vote. Allowed: john_1, psalm_23, luke_15. Change this list together with the CHECK, the RPC allow-list, and NEXT_CHAPTERS in christmas.js.';
comment on column public.christmas_hosts.on_the_wall is
  'Host opted to list first name and city on The First Night wall. Existing rows stay false; they did not opt in. Never expose email.';
comment on column public.christmas_hosts.room_n is
  'Stable public room number for hosts, assigned once at insert and never reshuffled.';

alter table public.christmas_hosts
  drop constraint if exists christmas_hosts_next_chapter_check;

alter table public.christmas_hosts
  add constraint christmas_hosts_next_chapter_check
  check (next_chapter is null or next_chapter in ('john_1', 'psalm_23', 'luke_15'));

create unique index if not exists christmas_hosts_room_n_key
  on public.christmas_hosts (room_n)
  where kind = 'host' and room_n is not null;

create sequence if not exists public.christmas_hosts_room_n_seq;

-- Backfill stable room numbers for hosts who signed up before this migration.
with numbered as (
  select id, row_number() over (order by created_at, id) as n
  from public.christmas_hosts
  where kind = 'host' and room_n is null
)
update public.christmas_hosts h
   set room_n = numbered.n
  from numbered
 where h.id = numbered.id;

-- If the table is empty, leave the new sequence at its default (next value 1).
-- setval(..., 0) is invalid, which is why the first apply failed after the test rows were deleted.
select setval(
  'public.christmas_hosts_room_n_seq',
  max_n,
  true
)
from (select max(room_n) as max_n from public.christmas_hosts) s
where max_n is not null and max_n >= 1;

-- Signature changes, so drop the old function first, then recreate and re-grant.
drop function if exists public.join_christmas_eve(text, text, text, text, text, text, integer, boolean);

create or replace function public.join_christmas_eve(
  p_kind text,
  p_email text,
  p_name text default null,
  p_city text default null,
  p_region text default null,
  p_country text default null,
  p_expected_people integer default null,
  p_consent_updates boolean default true,
  p_next_chapter text default null,
  p_on_the_wall boolean default false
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
  v_chapter text;
  v_wall boolean;
  v_id uuid;
  v_room integer;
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

  v_chapter := nullif(lower(trim(coalesce(p_next_chapter, ''))), '');
  if v_chapter is not null and v_chapter not in ('john_1', 'psalm_23', 'luke_15') then
    raise exception 'Please pick a chapter.' using errcode = '22023';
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
    v_wall := coalesce(p_on_the_wall, false);
  else
    v_people := null;
    v_wall := false;
  end if;

  insert into public.christmas_hosts (
    kind, name, email, city, region, country, expected_people, consent_updates,
    next_chapter, on_the_wall
  ) values (
    v_kind, v_name, v_email, v_city, v_region, v_country, v_people,
    coalesce(p_consent_updates, true),
    v_chapter, v_wall
  )
  on conflict ((lower(email)), kind) do update set
    name = excluded.name,
    city = excluded.city,
    region = excluded.region,
    country = excluded.country,
    expected_people = excluded.expected_people,
    consent_updates = excluded.consent_updates,
    next_chapter = excluded.next_chapter,
    on_the_wall = excluded.on_the_wall
  returning id, room_n into v_id, v_room;

  if v_kind = 'host' and v_room is null then
    update public.christmas_hosts
       set room_n = nextval('public.christmas_hosts_room_n_seq')
     where id = v_id
       and room_n is null
    returning room_n into v_room;
  end if;

  return jsonb_build_object(
    'ok', true,
    'kind', v_kind,
    'room_n', v_room
  );
end;
$$;

comment on function public.join_christmas_eve(text, text, text, text, text, text, integer, boolean, text, boolean) is
  'Public signup for Christmas Eve. Upserts a host or waitlist row. Optional p_next_chapter and p_on_the_wall; room_n is assigned once for hosts. Does not return email or other personal data beyond room_n.';

create or replace function public.christmas_eve_count()
returns jsonb
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  with vote_total as (
    select count(*)::integer as n
    from public.christmas_hosts
    where next_chapter is not null
  )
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
    ),
    'votes', (
      select jsonb_build_object(
        'total', vote_total.n,
        'revealed', vote_total.n >= 50,
        'counts', case
          when vote_total.n >= 50 then (
            select coalesce(jsonb_object_agg(id, n), '{}'::jsonb)
            from (
              select ch.id, count(h.next_chapter)::integer as n
              from (
                values ('john_1'), ('psalm_23'), ('luke_15')
              ) as ch(id)
              left join public.christmas_hosts h
                on h.next_chapter = ch.id
              group by ch.id
            ) counted
          )
          else '{}'::jsonb
        end
      )
      from vote_total
    ),
    'wall', (
      select coalesce(jsonb_agg(
        jsonb_build_object(
          'first_name', left(split_part(trim(name), ' ', 1), 32),
          'city', left(trim(city), 32),
          'room_n', room_n
        )
        order by room_n nulls last, created_at
      ), '[]'::jsonb)
      from public.christmas_hosts
      where kind = 'host'
        and on_the_wall is true
        and name is not null
        and char_length(trim(name)) > 0
        and city is not null
        and char_length(trim(city)) > 0
    )
  );
$$;

comment on function public.christmas_eve_count() is
  'Public totals only: rooms, expected readers, waitlist, cities, The First Night wall (first name + city + room_n, no emails), and January vote totals (per-chapter counts only once 50 votes exist).';

revoke all on function public.join_christmas_eve(text, text, text, text, text, text, integer, boolean, text, boolean) from public;
grant execute on function public.join_christmas_eve(text, text, text, text, text, text, integer, boolean, text, boolean) to anon, authenticated;

revoke all on function public.christmas_eve_count() from public;
grant execute on function public.christmas_eve_count() to anon, authenticated;

-- Table privileges stay revoked. Do not grant select, insert, update, or delete
-- to anon or authenticated.

commit;

-- -----------------------------------------------------------------------------
-- Optional, also not applied: track which invite link a signup came from.
-- Not required for the wall or the vote. Add only if we want to measure invites.
--
-- alter table public.christmas_hosts
--   add column if not exists invited_by_name text,
--   add column if not exists invited_by_city text;
-- Then join_christmas_eve would take optional p_invited_by_name / p_invited_by_city
-- (same length cap and sanitization as name/city) and store them on insert.
-- Never return these from christmas_eve_count.
-- -----------------------------------------------------------------------------
