'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { BatteryMedium, Footprints, MapPin } from 'lucide-react';

import { park, unlock } from '@/actions/scoot';
import { cn } from '@/lib/cn';
import {
  BLOCK_METRES,
  type Corner,
  metresBetween,
  minutesFor,
  nearest,
  placeAfter,
  priceOf,
  rangeOf,
  YOU,
} from '@/lib/streets';
import { useLanguage } from '@/lib/words-context';
import type { City, OpenRide } from '@/server/scoot';
import { Spinner, useToast } from '@/ui';

import { blockButton } from './block-button';
import { CityMap, onMap } from './city-map';
import { ScooterPin } from './scooter-pin';

const SHOWN = 6;
const WALK_METRES_A_MINUTE = 80;
/** The ride is played fast: a block takes this long. */
const BLOCK_MS = 700;

type Props = { city: City; ride: OpenRide | null };

/** Finding a scooter, and riding it. */
export function RideDesk({ city, ride }: Props) {
  return ride ? <Riding key={ride.id} city={city} ride={ride} /> : <Finding key={city.slug} city={city} />;
}

function Finding({ city }: { city: City }) {
  const { t, formats } = useLanguage();
  const toast = useToast();
  const scooters = nearest(city.scooters);
  const [picked, setPicked] = useState(scooters[0]?.code);
  const [isUnlocking, startUnlocking] = useTransition();
  const chosen = scooters.find(({ code }) => code === picked) ?? scooters[0];
  const you = onMap(YOU);
  const handleUnlock = () =>
    startUnlocking(async () => {
      if (!chosen) return;
      const problem = await unlock(chosen.code);
      if (problem) toast(t(problem), 'danger');
    });
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:gap-8">
      <CityMap city={city.slug} label={t('ride.map', { city: city.name })}>
        {scooters.toReversed().map((scooter) => (
          // The list beside the map does the same for a keyboard.
          // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
          <g
            key={scooter.code}
            aria-hidden="true"
            data-code={scooter.code}
            onClick={() => setPicked(scooter.code)}
            className="cursor-pointer"
          >
            <ScooterPin at={scooter} battery={scooter.battery} isPicked={scooter.code === chosen?.code} />
          </g>
        ))}
        <g transform={`translate(${you.x} ${you.y})`}>
          <circle r={26} className="ping fill-[#2f6fde]/30" />
          <circle r={14} className="fill-[#2f6fde] stroke-white" strokeWidth={5} />
        </g>
      </CityMap>
      <section aria-labelledby="near" className="flex flex-col gap-4">
        <h2 id="near" className="title-item">
          {t('ride.near')}
        </h2>
        {scooters.length === 0 && <p className="text-fg-muted">{t('ride.none')}</p>}
        <ul className="flex flex-col gap-2">
          {scooters.slice(0, SHOWN).map((scooter) => {
            const metres = metresBetween(YOU, scooter);
            const isPicked = scooter.code === chosen?.code;
            return (
              <li key={scooter.code}>
                <button
                  type="button"
                  aria-pressed={isPicked}
                  onClick={() => setPicked(scooter.code)}
                  className={cn(
                    'flex w-full cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 border-s-5 bg-surface-sunken px-4 py-3 text-start text-[15px] text-fg-muted focus-ring transition-colors hover:bg-border',
                    isPicked ? 'border-sun' : 'border-transparent',
                  )}
                >
                  <bdi className="w-full font-display font-bold text-fg">{scooter.code}</bdi>
                  <span className="flex items-center gap-1.5">
                    <Footprints aria-hidden="true" className="size-4" />
                    {metres === 0
                      ? t('ride.here')
                      : t('ride.walk', { count: Math.max(1, Math.round(metres / WALK_METRES_A_MINUTE)) })}
                  </span>
                  <span className={cn('flex items-center gap-1.5', scooter.battery < 25 && 'text-danger')}>
                    <BatteryMedium aria-hidden="true" className="size-4 rtl:-scale-x-100" />
                    {t('ride.range', {
                      battery: formats.percent(scooter.battery / 100),
                      range: formats.number(rangeOf(scooter.battery) / 1000),
                    })}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="text-[15px] leading-6.25 text-fg-muted">
          {t('ride.price', { unlock: formats.money(100), minute: formats.money(25) })}
        </p>
        {chosen && (
          <button type="button" onClick={handleUnlock} aria-busy={isUnlocking || undefined} className={blockButton()}>
            {isUnlocking && <Spinner />}
            {t('ride.unlock', { code: chosen.code })}
          </button>
        )}
      </section>
    </div>
  );
}

function Riding({ city, ride }: { city: City; ride: OpenRide }) {
  const { t, formats, lang } = useLanguage();
  const toast = useToast();
  /** The leg being ridden, and how far along it. A new corner starts a new leg from where they are. */
  const [leg, setLeg] = useState({ from: ride.from, to: ride.from });
  const [along, setAlong] = useState(0);
  const [isParking, startParking] = useTransition();
  const start = useRef(0);
  const length = metresBetween(leg.from, leg.to);
  const isMoving = along < length;
  const at = placeAfter(leg.from, leg.to, along);
  const total = metresBetween(ride.from, isMoving ? at : leg.to);
  const speed = isMoving ? 18 + Math.round(5 * Math.sin((along / BLOCK_METRES) * 2)) : 0;

  useEffect(() => {
    if (length === 0) return;
    let frame = 0;
    const step = (now: number) => {
      start.current ||= now;
      const gone = Math.min(length, ((now - start.current) / BLOCK_MS) * BLOCK_METRES);
      setAlong(gone);
      if (gone < length) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [leg, length]);

  const handleCorner = (to: Corner) => {
    if (isMoving || isParking) return;
    start.current = 0;
    setLeg({ from: leg.to, to });
    setAlong(0);
  };
  const handlePark = () =>
    startParking(async () => {
      const problem = await park(leg.to, lang);
      if (problem) toast(t(problem), 'danger');
    });
  const target = onMap(leg.to);
  const route = [leg.from, { x: leg.to.x, y: leg.from.y }, leg.to]
    .map((corner) => Object.values(onMap(corner)).join(' '))
    .join('L');
  const readings = [
    [t('ride.speed'), t('ride.kmh', { speed: formats.number(speed) })],
    [t('ride.distance'), t('ride.metres', { metres: formats.number(Math.round(total)) })],
    [t('ride.time'), t('ride.minutes', { count: minutesFor(total) })],
    [t('ride.cost'), formats.money(priceOf(Math.round(total)))],
  ];
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:gap-8">
      <CityMap
        city={city.slug}
        label={t('ride.map', { city: city.name })}
        onCorner={handleCorner}
        cornerLabel={({ x, y }) => t('ride.corner', { street: y + 1, avenue: x + 1 })}
      >
        <g className="pointer-events-none">
          {isMoving && (
            <path
              d={`M${route}`}
              fill="none"
              className="stroke-sun"
              strokeWidth={9}
              strokeLinejoin="round"
              strokeDasharray="4 18"
              strokeLinecap="round"
            />
          )}
          {isMoving && <circle cx={target.x} cy={target.y} r={20} fill="none" className="stroke-sun" strokeWidth={8} />}
          <ScooterPin at={at} battery={100} isPicked />
        </g>
      </CityMap>
      <section aria-labelledby="riding" className="flex flex-col gap-5">
        <h2 id="riding" className="title-item">
          {t('ride.on', { code: ride.scooter })}
        </h2>
        <output className="flex items-start gap-2 text-[15px] leading-6.25 text-fg-muted">
          <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0" />
          {isMoving ? t('ride.going') : total === 0 ? t('ride.pick') : t('ride.arrived')}
        </output>
        <dl className="grid grid-cols-2 gap-px bg-border">
          {readings.map(([label, value]) => (
            <div key={label} className="bg-surface-sunken p-4">
              <dt className="text-sm text-fg-muted">{label}</dt>
              <dd className="mt-1 font-display text-[22px] leading-7 font-bold text-fg tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <button
          type="button"
          onClick={handlePark}
          disabled={isMoving}
          aria-busy={isParking || undefined}
          className={blockButton()}
        >
          {isParking && <Spinner />}
          {t(total === 0 ? 'ride.leave' : 'ride.park')}
        </button>
      </section>
    </div>
  );
}
