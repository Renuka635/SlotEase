const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  isValidTimeString,
  parseTimeToMinutes,
  minutesToTime,
  parseDateOnlyUTC,
  formatDateOnlyUTC,
} = require('../utils/timeUtils');

describe('timeUtils', () => {
  it('validates HH:mm 24-hour strings', () => {
    assert.equal(isValidTimeString('00:00'), true);
    assert.equal(isValidTimeString('09:30'), true);
    assert.equal(isValidTimeString('23:59'), true);
    assert.equal(isValidTimeString('24:00'), false);
    assert.equal(isValidTimeString('9:00'), false);
    assert.equal(isValidTimeString('12:60'), false);
  });

  it('converts between HH:mm and minutes', () => {
    assert.equal(parseTimeToMinutes('09:30'), 570);
    assert.equal(parseTimeToMinutes('00:00'), 0);
    assert.equal(parseTimeToMinutes('invalid'), null);
    assert.equal(minutesToTime(570), '09:30');
    assert.equal(minutesToTime(0), '00:00');
    assert.equal(minutesToTime(1440), null);
    assert.equal(minutesToTime(-5), null);
  });

  it('parses valid calendar dates as UTC midnight and rejects impossible dates', () => {
    const valid = parseDateOnlyUTC('2028-02-29');
    assert.ok(valid instanceof Date);
    assert.equal(formatDateOnlyUTC(valid), '2028-02-29');
    assert.equal(valid.getUTCDay(), 2);

    assert.equal(parseDateOnlyUTC('2026-02-29'), null);
    assert.equal(parseDateOnlyUTC('2026-04-31'), null);
    assert.equal(parseDateOnlyUTC('2026-13-01'), null);
    assert.equal(parseDateOnlyUTC('not-a-date'), null);
  });
});
