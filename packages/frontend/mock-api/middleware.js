// Made-up responses of the APIs the app uses, for `yarn dev:mock` and the
// browser tests. The same package and day always give the same numbers.
//
// Any valid package name works. These parts of a name have a special meaning:
//   mock-missing  the package does not exist
//   mock-flat     exactly 1,000 downloads every day
//   mock-today    the downloads of today are in already (npm reports 0 for others)
//   mock-slow     the downloads take 1.5 seconds to load
const DAY_IN_MS = 24 * 60 * 60 * 1000;
const SLOW_RESPONSE_MS = 1500;

// same as in worker/index.ts
const PACKAGE_NAME_PATTERN = /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/i;

const toDay = time => new Date(time).toISOString().slice(0, 10);

const packageExists = name =>
  PACKAGE_NAME_PATTERN.test(name) && !name.includes('mock-missing');

// A number from 0 up to 1 that only depends on the text (FNV-1a hash)
const pseudoRandom = text => {
  let hash = 2166136261;
  for (const character of text) {
    hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  }
  return ((hash ^ (hash >>> 15)) >>> 0) / 2 ** 32;
};

const getDownloadCount = (name, time, now) => {
  // npm reports 0 downloads for days it has no data of yet
  const latestDay = name.includes('mock-today') ? now : now - DAY_IN_MS;
  if (toDay(time) > toDay(latestDay)) return 0;
  if (name.includes('mock-flat')) return 1000;

  const average = 10 ** (4 + 3 * pseudoRandom(name));
  const yearsSince2020 = (time - Date.UTC(2020, 0, 1)) / (365 * DAY_IN_MS);
  const growth = 1 + 0.2 * yearsSince2020;
  const isWeekend = [0, 6].includes(new Date(time).getUTCDay());
  const noise = 0.9 + 0.2 * pseudoRandom(`${name} ${toDay(time)}`);
  return Math.round(average * growth * (isWeekend ? 0.4 : 1) * noise);
};

const getDownloads = (name, start, end, now) => {
  const downloads = [];
  for (let time = Date.parse(start); time <= Date.parse(end); ) {
    downloads.push({
      downloads: getDownloadCount(name, time, now),
      day: toDay(time),
    });
    time += DAY_IN_MS;
  }
  return { start, end, package: name, downloads };
};

// https://github.com/npm/registry/blob/main/docs/download-counts.md
const handleDownloads = async (req, res, now) => {
  const [, start, end, packages] = req.path.match(
    /^\/__mock\/npm\/downloads\/range\/([\d-]+):([\d-]+)\/(.+)$/,
  );
  const names = decodeURIComponent(packages).split(',');
  if (names.some(name => name.includes('mock-slow'))) {
    await new Promise(resolve => setTimeout(resolve, SLOW_RESPONSE_MS));
  }

  if (names.length > 1) {
    // a request for several packages has null for those that do not exist
    res.json(
      Object.fromEntries(
        names.map(name => [
          name,
          packageExists(name) ? getDownloads(name, start, end, now) : null,
        ]),
      ),
    );
  } else if (packageExists(names[0])) {
    res.json(getDownloads(names[0], start, end, now));
  } else {
    res.status(404).json({ error: `package ${names[0]} not found` });
  }
};

// See worker/index.ts
const handleNpmMetadata = (req, res, now) => {
  const name = req.query.packageName;
  if (!packageExists(name)) {
    res.status(500).send('Unknown error');
    return;
  }
  const releaseDatesByVersion = {};
  for (let i = 0; i < 12; i++) {
    releaseDatesByVersion[`1.${11 - i}.0`] = new Date(
      now - (10 + i * 30) * DAY_IN_MS,
    ).toISOString();
  }
  const hasTypings = pseudoRandom(name) < 0.5;
  res.json({
    definitivelyTyped: !hasTypings,
    hasTypings,
    latestVersion: '1.11.0',
    description: `Made-up description of ${name}`,
    releaseDatesByVersion,
  });
};

const handleBundleSize = (req, res) => {
  const name = req.query.package;
  if (!packageExists(name)) {
    res.status(404).json({ error: { code: 'PackageNotFoundError' } });
    return;
  }
  const size = Math.round(2000 + 200000 * pseudoRandom(name));
  res.json({ name, size, gzip: Math.round(size / 3) });
};

module.exports = (req, res, next) => {
  const now = Date.parse(req.headers['x-mock-now']) || Date.now();

  if (req.path.startsWith('/__mock/npm/downloads/range/')) {
    handleDownloads(req, res, now).catch(next);
  } else if (req.path === '/__mock/bundlephobia/api/size') {
    handleBundleSize(req, res);
  } else if (req.path === '/api/npm-metadata') {
    handleNpmMetadata(req, res, now);
  } else if (/^\/(api|__mock)\//.test(req.path)) {
    res.status(404).send('Not found');
  } else {
    next();
  }
};
