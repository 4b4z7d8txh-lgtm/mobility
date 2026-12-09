/** Date helpers working on local calendar dates as YYYY-MM-DD strings. */

export const toISODate = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const today = (): string => toISODate(new Date());

export const parseISODate = (s: string): Date => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const utcDay = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
};

/** b - a in whole days. */
export const diffDays = (a: string, b: string): number => utcDay(b) - utcDay(a);

export const addDays = (s: string, n: number): string => {
  const d = parseISODate(s);
  d.setDate(d.getDate() + n);
  return toISODate(d);
};

/** 0 = Monday … 6 = Sunday */
export const weekdayIndex = (s: string): 0 | 1 | 2 | 3 | 4 | 5 | 6 =>
  ((parseISODate(s).getDay() + 6) % 7) as 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Monday of the week containing s. */
export const startOfWeek = (s: string): string => addDays(s, -weekdayIndex(s));

export const formatDate = (s: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  parseISODate(s).toLocaleDateString(undefined, opts);
