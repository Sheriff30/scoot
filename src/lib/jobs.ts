/** The open jobs, and the city each is in. Their names are in the words. */
export const JOBS = [
  { slug: 'general-manager', city: 'jakarta' },
  { slug: 'ui-ux-designer', city: 'yokohama' },
  { slug: 'copywriter', city: 'new-york' },
  { slug: 'graphic-designer', city: 'new-york' },
  { slug: 'fleet-supervisor', city: 'jakarta' },
  { slug: 'ux-analyst', city: 'london' },
] as const;
export const JOB_SLUGS = JOBS.map(({ slug }) => slug);
