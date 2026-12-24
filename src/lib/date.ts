const IST_TIMEZONE = 'Asia/Kolkata';

const istDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: IST_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const displayDateFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: IST_TIMEZONE,
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const displayDateTimeFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: IST_TIMEZONE,
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

/**
 * Formats any Date (or timestamp) as an IST calendar date string: YYYY-MM-DD.
 * Never use Date#toISOString().split('T')[0] — between 00:00 and 05:29 IST it
 * returns the previous calendar day in UTC.
 */
export function toISTDateString(input: Date | string | number = new Date()): string {
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) return '';
  return istDateFormatter.format(date);
}

export function todayIST(): string {
  return toISTDateString(new Date());
}

/**
 * Adds `days` to a YYYY-MM-DD IST calendar date without UTC drift.
 */
export function addDaysIST(ymd: string, days: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
  if (!match) return '';
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = new Date(Date.UTC(year, month - 1, day + days));
  return utc.toISOString().slice(0, 10);
}

export function isPastIST(ymd: string, referenceToday = todayIST()): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(ymd) && ymd < referenceToday;
}

export function formatDateIN(input: string | Date | number | null | undefined): string {
  if (!input) return '—';
  // Parse bare YYYY-MM-DD at IST noon to avoid timezone rollover when displaying.
  const date =
    typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input)
      ? new Date(`${input}T12:00:00+05:30`)
      : input instanceof Date
        ? input
        : new Date(input);
  if (Number.isNaN(date.getTime())) return '—';
  return displayDateFormatter.format(date);
}

export function formatDateTimeIN(input: string | Date | number | null | undefined): string {
  if (!input) return '—';
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) return '—';
  return displayDateTimeFormatter.format(date);
}
