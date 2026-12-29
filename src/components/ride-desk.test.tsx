import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { park, unlock } from '@/actions/scoot';
import { renderWith } from '@/testing/render';

import { RideDesk } from './ride-desk';

vi.mock('@/actions/scoot', () => ({ unlock: vi.fn(), park: vi.fn() }));
const CITY = {
  slug: 'london',
  name: 'London',
  country: 'United Kingdom',
  at: { x: 0, y: 0 },
  scooters: [
    { code: 'S-1', city: 'london', x: 11, y: 7, battery: 90 },
    { code: 'S-2', city: 'london', x: 5, y: 5, battery: 20 },
  ],
};

describe('the desk', () => {
  beforeEach(() => vi.clearAllMocks());

  it('offers the nearest, and unlocks the one picked', async () => {
    vi.mocked(unlock).mockResolvedValue('errors.taken');
    const { person } = renderWith(<RideDesk city={CITY} ride={null} />);
    expect(screen.getByRole('button', { name: 'Unlock S-2' })).toBeTruthy();
    await person.click(screen.getByRole('button', { name: /^S-1.*minutes/ }));
    await person.click(screen.getByRole('button', { name: 'Unlock S-1' }));
    expect(unlock).toHaveBeenCalledWith('S-1');
    expect(await screen.findByText('Somebody just took that one. Pick another.')).toBeTruthy();
  });

  it('gives it back for nothing when it has not moved', async () => {
    const { person } = renderWith(
      <RideDesk city={CITY} ride={{ id: 'r', scooter: 'S-2', city: 'london', from: { x: 5, y: 5 } }} />,
    );
    await person.click(screen.getByRole('button', { name: 'Leave it here' }));
    expect(park).toHaveBeenCalledWith({ x: 5, y: 5 }, 'en');
  });
});
