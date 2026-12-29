-- Scoot, in its own schema: the Supabase project is shared by the portfolio's apps.
create schema if not exists scoot;
grant usage on schema scoot to anon, authenticated, service_role;

create table scoot.cities (
  slug text primary key,
  name_en text not null,
  name_ar text not null,
  country_en text not null,
  country_ar text not null,
  -- Where its pin goes on the world map, in percent.
  map_x numeric not null,
  map_y numeric not null,
  position smallint not null
);

-- A city is a grid of twelve streets by eight, a hundred metres apart. Scooters stand on the corners.
create table scoot.scooters (
  code text primary key,
  city text not null references scoot.cities,
  x smallint not null check (x between 0 and 11),
  y smallint not null check (y between 0 and 7),
  battery smallint not null check (battery between 0 and 100),
  rider uuid references auth.users on delete set null
);
create index scooters_city on scoot.scooters (city);
create unique index scooters_rider on scoot.scooters (rider) where rider is not null;

create table scoot.rides (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  scooter text not null references scoot.scooters,
  city text not null references scoot.cities,
  from_x smallint not null,
  from_y smallint not null,
  to_x smallint,
  to_y smallint,
  metres integer,
  minutes smallint,
  cents integer,
  started_at timestamptz not null default now(),
  ended_at timestamptz
);
create index rides_owner on scoot.rides (user_id, started_at desc);
create index rides_scooter on scoot.rides (scooter);
create index rides_city on scoot.rides (city);

create table scoot.applications (
  id uuid primary key default gen_random_uuid(),
  job text not null check (char_length(job) <= 40),
  name text not null check (char_length(name) between 1 and 80),
  email text not null check (char_length(email) between 3 and 120),
  message text not null check (char_length(message) <= 2000),
  at timestamptz not null default now()
);

create table scoot.city_votes (
  city text not null check (char_length(city) between 2 and 60),
  email text not null check (char_length(email) between 3 and 120),
  at timestamptz not null default now(),
  primary key (city, email)
);

alter table scoot.cities enable row level security;
alter table scoot.scooters enable row level security;
alter table scoot.rides enable row level security;
alter table scoot.applications enable row level security;
alter table scoot.city_votes enable row level security;

create policy "everyone reads" on scoot.cities for select to anon, authenticated using (true);
create policy "everyone reads" on scoot.scooters for select to anon, authenticated using (true);
create policy "own rides" on scoot.rides for select to authenticated using (user_id = (select auth.uid()));
grant select on scoot.cities to anon, authenticated;
-- Who is on a scooter is nobody's business; that somebody is, is in `free()`.
grant select (code, city, x, y, battery) on scoot.scooters to anon, authenticated;
grant select on scoot.rides to authenticated;

create function scoot.free() returns table (code text, city text, x smallint, y smallint, battery smallint) language sql stable security definer set search_path = '' as $$
  select s.code, s.city, s.x, s.y, s.battery from scoot.scooters s where s.rider is null order by s.code
$$;

-- Unlocks a scooter for whoever asks first.
create function scoot.unlock(p_code text) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := (select auth.uid());
  v_scooter scoot.scooters;
  v_ride uuid;
begin
  if v_user is null then raise exception 'signed out' using errcode = '42501'; end if;
  -- Rides that somebody walked away from.
  update scoot.scooters s set rider = null
  where s.rider is not null and not exists (select 1 from scoot.rides r where r.scooter = s.code and r.ended_at is null and r.started_at > now() - interval '30 minutes');
  update scoot.rides set ended_at = now(), to_x = from_x, to_y = from_y, metres = 0, minutes = 0, cents = 0 where ended_at is null and started_at <= now() - interval '30 minutes';
  if exists (select 1 from scoot.rides where user_id = v_user and ended_at is null) then raise exception 'riding' using errcode = 'P0001'; end if;
  select * into v_scooter from scoot.scooters where code = p_code for update;
  if v_scooter.code is null or v_scooter.rider is not null then raise exception 'taken' using errcode = 'P0001'; end if;
  update scoot.scooters set rider = v_user where code = p_code;
  insert into scoot.rides (user_id, scooter, city, from_x, from_y) values (v_user, p_code, v_scooter.city, v_scooter.x, v_scooter.y) returning id into v_ride;
  return v_ride;
end $$;

-- Parks it on a corner. The distance, the time and the price are worked out here, not by the page.
create function scoot.park(p_x integer, p_y integer) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_ride scoot.rides;
  v_metres integer;
  v_minutes integer;
begin
  select * into v_ride from scoot.rides where user_id = (select auth.uid()) and ended_at is null for update;
  if v_ride.id is null then raise exception 'not riding' using errcode = 'P0001'; end if;
  v_metres := (abs(p_x - v_ride.from_x) + abs(p_y - v_ride.from_y)) * 100;
  v_minutes := ceil(v_metres / 300.0);
  update scoot.rides set to_x = p_x, to_y = p_y, metres = v_metres, minutes = v_minutes,
    cents = case when v_metres = 0 then 0 else 100 + v_minutes * 25 end, ended_at = now()
  where id = v_ride.id;
  -- Two percent for each hundred metres. When it runs low, the crew comes by with a full one.
  update scoot.scooters set rider = null, x = p_x, y = p_y,
    battery = case when battery - v_metres / 50 < 10 then 100 else battery - v_metres / 50 end
  where code = v_ride.scooter;
  return v_ride.id;
end $$;

create function scoot.apply(p_job text, p_name text, p_email text, p_message text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from scoot.applications where email = lower(p_email) and at > now() - interval '1 day') >= 5 then raise exception 'too many' using errcode = 'P0001'; end if;
  insert into scoot.applications (job, name, email, message) values (p_job, p_name, lower(p_email), p_message);
end $$;

-- Counts a city once for each person, and says how many there are now.
create function scoot.vote(p_city text, p_email text) returns bigint language plpgsql security definer set search_path = '' as $$
begin
  insert into scoot.city_votes (city, email) values (initcap(btrim(p_city)), lower(btrim(p_email))) on conflict do nothing;
  return (select count(*) from scoot.city_votes where city = initcap(btrim(p_city)));
end $$;

revoke execute on all functions in schema scoot from public;
grant execute on function scoot.free, scoot.apply, scoot.vote to anon, authenticated;
grant execute on function scoot.unlock, scoot.park to authenticated;

insert into scoot.cities (slug, name_en, name_ar, map_x, map_y, country_en, country_ar, position) values
  ('new-york', 'New York', 'نيويورك', 21.7, 13, 'United States', 'الولايات المتحدة', 1),
  ('london', 'London', 'لندن', 43.9, 3.2, 'United Kingdom', 'المملكة المتحدة', 2),
  ('jakarta', 'Jakarta', 'جاكرتا', 78.7, 46, 'Indonesia', 'إندونيسيا', 3),
  ('yokohama', 'Yokohama', 'يوكوهاما', 85.7, 14.4, 'Japan', 'اليابان', 4);

insert into scoot.scooters (code, city, x, y, battery) values
  ('S-107', 'new-york', 9, 6, 27),
  ('S-114', 'new-york', 8, 3, 48),
  ('S-121', 'new-york', 9, 2, 27),
  ('S-128', 'new-york', 9, 7, 48),
  ('S-135', 'new-york', 2, 5, 96),
  ('S-142', 'new-york', 5, 5, 96),
  ('S-149', 'new-york', 6, 4, 74),
  ('S-156', 'new-york', 0, 1, 48),
  ('S-163', 'new-york', 0, 0, 18),
  ('S-170', 'new-york', 10, 7, 96),
  ('S-177', 'new-york', 7, 7, 100),
  ('S-184', 'new-york', 4, 0, 74),
  ('S-191', 'new-york', 4, 6, 18),
  ('S-198', 'new-york', 6, 1, 27),
  ('S-205', 'london', 1, 5, 67),
  ('S-212', 'london', 5, 7, 27),
  ('S-219', 'london', 7, 7, 67),
  ('S-226', 'london', 6, 0, 48),
  ('S-233', 'london', 0, 4, 96),
  ('S-240', 'london', 10, 1, 96),
  ('S-247', 'london', 2, 6, 48),
  ('S-254', 'london', 6, 1, 48),
  ('S-261', 'london', 3, 4, 48),
  ('S-268', 'london', 9, 0, 48),
  ('S-275', 'london', 10, 0, 74),
  ('S-282', 'london', 8, 4, 96),
  ('S-289', 'london', 11, 3, 88),
  ('S-296', 'london', 5, 1, 96),
  ('S-303', 'jakarta', 7, 2, 100),
  ('S-310', 'jakarta', 9, 3, 100),
  ('S-317', 'jakarta', 7, 1, 18),
  ('S-324', 'jakarta', 1, 0, 96),
  ('S-331', 'jakarta', 10, 3, 39),
  ('S-338', 'jakarta', 6, 1, 88),
  ('S-345', 'jakarta', 0, 4, 59),
  ('S-352', 'jakarta', 1, 1, 81),
  ('S-359', 'jakarta', 11, 5, 81),
  ('S-366', 'jakarta', 7, 0, 100),
  ('S-373', 'jakarta', 4, 3, 74),
  ('S-380', 'jakarta', 6, 6, 81),
  ('S-387', 'jakarta', 3, 3, 74),
  ('S-394', 'jakarta', 11, 0, 39),
  ('S-401', 'yokohama', 1, 1, 88),
  ('S-408', 'yokohama', 1, 0, 18),
  ('S-415', 'yokohama', 6, 1, 81),
  ('S-422', 'yokohama', 9, 0, 88),
  ('S-429', 'yokohama', 3, 3, 59),
  ('S-436', 'yokohama', 5, 5, 39),
  ('S-443', 'yokohama', 1, 3, 59),
  ('S-450', 'yokohama', 2, 5, 67),
  ('S-457', 'yokohama', 3, 7, 59),
  ('S-464', 'yokohama', 0, 5, 81),
  ('S-471', 'yokohama', 11, 4, 67),
  ('S-478', 'yokohama', 6, 0, 67),
  ('S-485', 'yokohama', 3, 0, 96),
  ('S-492', 'yokohama', 8, 7, 67);
