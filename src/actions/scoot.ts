'use server';

import { refresh } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

import { type FormAction, readForm, typedIn } from '@/lib/form';
import { DEFAULT_LANG, isLang, to } from '@/lib/lang';
import { COLUMNS, ROWS } from '@/lib/streets';
import { supabase } from '@/server/supabase';
import { ensureUser } from '@/server/user';

const text = (longest: number) => z.string().trim().min(1, 'errors.required').max(longest, 'errors.long');
const email = text(120).pipe(z.email('errors.email'));

/** What went wrong, as a key in the words, or nothing. A visitor needs no account: they become a guest. */
export const unlock = async (code: string): Promise<string | null> => {
  if (!/^S-\d{1,6}$/.test(code)) return 'errors.taken';
  await ensureUser();
  const { error } = await (await supabase()).rpc('unlock', { p_code: code });
  refresh();
  if (!error) return null;
  return error.code === 'P0001' ? (error.message === 'riding' ? 'errors.riding' : 'errors.taken') : 'errors.connection';
};

const corner = z.object({
  x: z
    .number()
    .int()
    .min(0)
    .max(COLUMNS - 1),
  y: z
    .number()
    .int()
    .min(0)
    .max(ROWS - 1),
});
export const park = async (at: { x: number; y: number }, lang: string): Promise<string> => {
  const parsed = corner.safeParse(at);
  if (!parsed.success) return 'errors.connection';
  const { data, error } = await (await supabase()).rpc('park', { p_x: parsed.data.x, p_y: parsed.data.y });
  if (error) return 'errors.connection';
  redirect(`${to(isLang(lang) ? lang : DEFAULT_LANG, '/rides')}?new=${data}`);
};

export const applyFor: FormAction = async (_state, form) => {
  const { data, failed } = readForm(z.object({ job: text(40), name: text(80), email, message: text(2000) }), form);
  if (failed) return failed;
  const { error } = await (
    await supabase()
  ).rpc('apply', { p_job: data.job, p_name: data.name, p_email: data.email, p_message: data.message });
  if (error) return { problem: error.code === 'P0001' ? 'errors.tooMany' : 'errors.connection', values: typedIn(form) };
  return { done: 'apply.done' };
};

export const voteForCity: FormAction = async (_state, form) => {
  const { data, failed } = readForm(
    z.object({ city: text(60).pipe(z.string().min(2, 'errors.required')), email }),
    form,
  );
  if (failed) return failed;
  const { error } = await (await supabase()).rpc('vote', { p_city: data.city, p_email: data.email });
  return error ? { problem: 'errors.connection', values: typedIn(form) } : { done: 'vote.done' };
};
