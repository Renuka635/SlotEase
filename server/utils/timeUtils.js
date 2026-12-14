const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const isValidTimeString = (value) =>
  typeof value === 'string' && TIME_REGEX.test(value.trim());

const parseTimeToMinutes = (timeStr) => {
  const match = typeof timeStr === 'string' && timeStr.trim().match(TIME_REGEX);
  if (!match) {
    return null;
  }
  return Number(match[1]) * 60 + Number(match[2]);
};

const minutesToTime = (totalMinutes) => {
  if (!Number.isInteger(totalMinutes) || totalMinutes < 0 || totalMinutes >= 24 * 60) {
    return null;
  }
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
};

/**
 * Parses a YYYY-MM-DD string into a UTC-midnight Date object after verifying
 * that the calendar date actually exists (e.g. rejects 2026-02-31).
 */
const parseDateOnlyUTC = (dateStr) => {
  if (typeof dateStr !== 'string') {
    return null;
  }
  const match = dateStr.trim().match(DATE_REGEX);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
};

const formatDateOnlyUTC = (date) => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return null;
  }
  return date.toISOString().slice(0, 10);
};

const getTodayLocalDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getCurrentLocalMinutes = () => {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
};

module.exports = {
  DAY_NAMES,
  isValidTimeString,
  parseTimeToMinutes,
  minutesToTime,
  parseDateOnlyUTC,
  formatDateOnlyUTC,
  getTodayLocalDateString,
  getCurrentLocalMinutes,
};
