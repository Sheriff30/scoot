'use client';

import { useState } from 'react';

import { applyFor, voteForCity } from '@/actions/scoot';
import { cn } from '@/lib/cn';
import { useLanguage } from '@/lib/words-context';
import { ActionForm, Dialog, Field, SubmitButton, TextField } from '@/ui';

import { blockButton } from './block-button';

const SEND = 'w-full hover:border-sun';

export function ApplyButton({ job, name, className }: { job: string; name: string; className?: string }) {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      title={name}
      text={t('apply.text')}
      trigger={
        <button
          type="button"
          aria-label={`${t('apply.go')}, ${name}`}
          className={blockButton(cn('px-15.5', className))}
        >
          {t('apply.go')}
        </button>
      }
    >
      <ActionForm action={applyFor} onDone={() => setIsOpen(false)} className="flex flex-col gap-4">
        <input type="hidden" name="job" value={job} />
        <Field name="name" autoComplete="name" required label={t('apply.name')} />
        <Field name="email" type="email" autoComplete="email" dir="ltr" required label={t('auth.email')} />
        <TextField name="message" required label={t('apply.message')} hint={t('apply.hint')} />
        <SubmitButton className={blockButton(SEND)}>{t('apply.send')}</SubmitButton>
      </ActionForm>
    </Dialog>
  );
}

export function VoteButton() {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      title={t('vote.title')}
      text={t('vote.text')}
      trigger={
        <button type="button" className={blockButton()}>
          {t('locations.message')}
        </button>
      }
    >
      <ActionForm action={voteForCity} onDone={() => setIsOpen(false)} className="flex flex-col gap-4">
        <Field name="city" autoComplete="address-level2" required label={t('vote.city')} />
        <Field
          name="email"
          type="email"
          autoComplete="email"
          dir="ltr"
          required
          label={t('auth.email')}
          hint={t('vote.hint')}
        />
        <SubmitButton className={blockButton(SEND)}>{t('vote.send')}</SubmitButton>
      </ActionForm>
    </Dialog>
  );
}
