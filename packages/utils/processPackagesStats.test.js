import dummyData from 'utils/dummyData/log4js,winston.json';

import standardizeNpmPackageResponse from 'utils/stats/standardizeNpmPackageResponse';
import { processPackagesStats } from 'utils/processPackagesStats';

describe('processPackageStats', () => {
  it('converts packages to the right shape', () => {
    expect(
      processPackagesStats(standardizeNpmPackageResponse(dummyData)),
    ).toMatchSnapshot();
  });

  const getStats = (packageName, counts) => ({
    package: packageName,
    downloads: counts.map((downloads, i) => ({
      day: `2020-01-0${i + 1}`,
      downloads,
    })),
  });
  const getCounts = packagesStats =>
    processPackagesStats(packagesStats).map(({ entries }) =>
      entries.map(({ count }) => count),
    );

  it('removes the last day of all packages when one has no downloads', () => {
    expect(
      getCounts([
        getStats('a', [1, 2, 0]),
        undefined,
        getStats('b', [3, 0, 4]),
      ]),
    ).toEqual([
      [1, 2],
      [3, 0],
    ]);
  });

  it('keeps the last day when all packages have downloads', () => {
    expect(getCounts([getStats('a', [0, 1]), getStats('b', [3, 4])])).toEqual([
      [0, 1],
      [3, 4],
    ]);
  });
});
