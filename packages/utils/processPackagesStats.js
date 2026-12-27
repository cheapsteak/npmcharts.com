const _ = require('lodash');
const { format: formatDate, startOfDay } = require('date-fns');

export const processPackagesStats = (
  packagesDownloadStats,
  npmMetadataByPackageName,
) => {
  // npm reports 0 downloads until it has counted a day. When that is so for any
  // package, leave out the most recent day of all of them: the chart and the csv
  // export need the same days for each package.
  const isLastDayMissing = packagesDownloadStats.some(
    stats => stats && _.last(stats.downloads).downloads === 0,
  );

  return packagesDownloadStats.flatMap(singlePackageDownloadStats => {
    if (!singlePackageDownloadStats) return [];
    const packageName = singlePackageDownloadStats.package;
    const entries = singlePackageDownloadStats.downloads.map(npmModuleData => {
      const day = startOfDay(npmModuleData.day);
      return {
        day,
        count: npmModuleData.downloads,
        releases:
          npmMetadataByPackageName?.[packageName]?.releaseDates[
            formatDate(day, 'YYYY-MM-DD', null, 'UTC')
          ] || [],
      };
    });
    return [
      {
        name: packageName,
        entries: isLastDayMissing ? _.initial(entries) : entries,
      },
    ];
  });
};
