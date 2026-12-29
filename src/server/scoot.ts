import 'server-only';

import { cache } from 'react';

import type { Lang } from '@/lib/lang';

import { supabase } from './supabase';
import { getUser } from './user';

export const getCities = cache(async (lang: Lang) => {
  const client = await supabase();
  const [cities, scooters] = await Promise.all([
    client.from('cities').select('*').order('position'),
    client.rpc('free'),
  ]);
  const failed = cities.error ?? scooters.error;
  if (failed) throw failed;
  return (cities.data ?? []).map(({ slug, name_en, name_ar, country_en, country_ar, map_x, map_y }) => ({
    slug,
    name: lang === 'ar' ? name_ar : name_en,
    country: lang === 'ar' ? country_ar : country_en,
    at: { x: map_x, y: map_y },
    scooters: (scooters.data ?? []).filter(({ city }) => city === slug),
  }));
});
export type City = Awaited<ReturnType<typeof getCities>>[number];
export type Scooter = City['scooters'][number];

/** The ride this person is on, if they are. */
export const getOpenRide = cache(async () => {
  if (!(await getUser())) return null;
  const { data, error } = await (
    await supabase()
  )
    .from('rides')
    .select('id, scooter, city, from_x, from_y')
    .is('ended_at', null)
    .maybeSingle();
  if (error) throw error;
  return data && { id: data.id, scooter: data.scooter, city: data.city, from: { x: data.from_x, y: data.from_y } };
});
export type OpenRide = NonNullable<Awaited<ReturnType<typeof getOpenRide>>>;

export const getRides = async () => {
  if (!(await getUser())) return [];
  const { data, error } = await (
    await supabase()
  )
    .from('rides')
    .select('id, scooter, city, metres, minutes, cents, ended_at')
    .gt('metres', 0)
    .order('started_at', { ascending: false })
    .limit(50);
  if (error) throw error;
  return data;
};
