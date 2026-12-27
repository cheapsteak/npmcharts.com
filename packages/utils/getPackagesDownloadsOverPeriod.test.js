import { getPackagesDownloadsOverPeriod } from './getPackagesDownloadsOverPeriod';

jest.mock('./stats/fetchPackagesStats');
const { fetchPackagesStats } = require('./stats/fetchPackagesStats');

const stats = packageName => ({
  package: packageName,
  start: '2020-01-01',
  end: '2020-01-01',
  downloads: [{ day: '2020-01-01', downloads: 1 }],
});

const getDownloads = (packageNames, startDaysOffset) =>
  getPackagesDownloadsOverPeriod({
    packageNames,
    startDaysOffset,
    endDaysOffset: 0,
  });

describe('getPackagesDownloadsOverPeriod', () => {
  it('returns undefined for a single package that does not exist', async () => {
    fetchPackagesStats.mockResolvedValue(null);

    expect(await getDownloads(['nope'], 365)).toEqual([undefined]);
    expect(await getDownloads(['@foo/nope'], 365)).toEqual([undefined]);
  });

  it('keeps the other packages when one does not exist', async () => {
    fetchPackagesStats.mockResolvedValue({ react: stats('react'), nope: null });

    const oneYear = await getDownloads(['nope', 'react'], 365);
    expect(oneYear).toEqual([undefined, stats('react')]);

    const twoPeriods = await getDownloads(['nope', 'react'], 700);
    expect(twoPeriods[0]).toBeUndefined();
    expect(twoPeriods[1].downloads).toHaveLength(2);
  });
});
