import { aggregateByInterval } from './aggregateByInterval';

const getEntries = length =>
  Array.from({ length }, (_value, i) => ({
    count: 1,
    day: new Date(Date.UTC(2020, 0, i + 1)),
    releases: [],
  }));

describe('aggregateByInterval', () => {
  it('leaves out an incomplete first period', () => {
    const periods = aggregateByInterval(getEntries(16), { interval: 7 });

    expect(periods.map(({ count }) => count)).toEqual([7, 7]);
    expect(periods[0].day).toEqual(new Date('2020-01-03'));
    expect(periods[1].day).toEqual(new Date('2020-01-10'));
  });

  it('keeps all periods when they are complete', () => {
    const periods = aggregateByInterval(getEntries(60), { interval: 30 });

    expect(periods.map(({ count }) => count)).toEqual([30, 30]);
  });

  it('keeps the only period when it is incomplete', () => {
    const periods = aggregateByInterval(getEntries(3), { interval: 7 });

    expect(periods.map(({ count }) => count)).toEqual([3]);
  });

  it('does not change daily entries', () => {
    const entries = getEntries(3);

    expect(aggregateByInterval(entries, { interval: 1 })).toEqual(entries);
  });
});
