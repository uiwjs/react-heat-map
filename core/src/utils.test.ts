import {
  addDays,
  convertPanelColors,
  existColor,
  formatData,
  getDateToString,
  getStartOfWeek,
  isValidDate,
  numberSort,
  parseDate,
} from './utils';

it('keeps every color when there is no count yet', () => {
  expect(convertPanelColors(['white', 'lime', 'green'], 0)).toEqual({ 0: 'white', 1: 'lime', 2: 'green' });
});

it('spreads the colors over the highest count', () => {
  expect(convertPanelColors(['white', 'lime', 'green'], 20)).toEqual({ 0: 'white', 10: 'lime', 20: 'green' });
});

it('accepts a valid Date and rejects an invalid one', () => {
  expect(isValidDate(new Date('2016/01/11'))).toBe(true);
  expect(isValidDate(new Date('invalid'))).toBe(false);
});

it('parses date-only strings, Date objects, and timestamps', () => {
  expect(getDateToString(parseDate('2016/01/11')!)).toBe('2016/1/11');
  expect(getDateToString(parseDate('2016-1-2')!)).toBe('2016/1/2');
  expect(getDateToString(parseDate(new Date(2016, 0, 11))!)).toBe('2016/1/11');
  expect(parseDate(new Date('invalid'))).toBeNull();
  expect(parseDate('2016/02/31')).toBeNull();
  expect(parseDate('2016/13/01')).toBeNull();
  expect(getDateToString(parseDate('2016-01-11T00:00:00')!)).toBe('2016/1/11');
  expect(parseDate('not-a-date')).toBeNull();
});

it('adds days and snaps a date to the start of the week', () => {
  expect(getDateToString(addDays(new Date(2016, 0, 11), 2))).toBe('2016/1/13');
  const start = getStartOfWeek(new Date(2016, 0, 13, 15, 30));
  expect(start.getDay()).toBe(0);
  expect(getDateToString(start)).toBe('2016/1/10');
  expect(start.getHours()).toBe(0);
});

it('indexes values by date and skips invalid items', () => {
  expect(formatData()).toEqual({});
  expect(
    formatData([
      { date: '2016/01/11', count: 2 },
      { date: '2016-01-12', count: 4, content: 'ok' },
      { date: '2016/02/31', count: 9 },
      { date: '', count: 1 },
    ]),
  ).toEqual({
    '2016/1/11': { date: '2016/1/11', count: 2 },
    '2016/1/12': { date: '2016/1/12', count: 4, content: 'ok' },
  });
});

it('sorts numbers in ascending order', () => {
  expect(numberSort()).toEqual([]);
  expect(numberSort([3, 1, 2, 2])).toEqual([1, 2, 2, 3]);
});

it('picks the color for a count from the panel map', () => {
  const colors = { 0: 'white', 10: 'lime', 20: 'green' };
  expect(existColor(0, [0, 10, 20], colors)).toBe('lime');
  expect(existColor(10, [0, 10, 20], colors)).toBe('green');
  expect(existColor(25, [0, 10, 20], colors)).toBe('green');
  expect(existColor(0, [])).toBe('');
  expect(existColor(undefined as unknown as number, [1], { 1: 'lime' })).toBe('lime');
});
