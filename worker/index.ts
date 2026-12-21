/**
 * Cloudflare Worker for npmcharts.com.
 *
 * Static files are served from Workers Static Assets (see wrangler.jsonc). This
 * script only runs for `/api/*`, so asset requests stay free and do not count
 * towards the daily request limit.
 */

import { getTypesPackageName } from '../packages/utils/getTypesPackageName';

interface Env {
  ASSETS: Fetcher;
}

type NpmMetadata = {
  definitivelyTyped: boolean;
  hasTypings: boolean | null;
  latestVersion?: string;
  description?: string;
  releaseDatesByVersion?: Record<string, string>;
};

type VersionManifest = {
  version: string;
  description?: string;
  types?: unknown;
  typings?: unknown;
};

type DepsDevPackage = {
  versions?: Array<{ versionKey?: { version?: string }; publishedAt?: string }>;
};

const REGISTRY_URL = 'https://registry.npmjs.org';
const DEPS_DEV_URL = 'https://api.deps.dev/v3/systems/npm/packages';

// How long a computed response is kept in the edge cache, and in browsers.
const CACHE_SECONDS = 3600;

// npm package names, including legacy names with capital letters.
const PACKAGE_NAME_PATTERN = /^(?:@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/i;

const readVersionMetadata = (
  version: VersionManifest | undefined,
): Omit<NpmMetadata, 'definitivelyTyped' | 'releaseDatesByVersion'> => ({
  hasTypings: version ? 'types' in version || 'typings' in version : null,
  latestVersion: version?.version,
  description: version?.description,
});

const fetchLatestVersionMetadata = async (
  packageName: string,
): Promise<Omit<NpmMetadata, 'definitivelyTyped' | 'releaseDatesByVersion'>> => {
  // The manifest of the latest version is a few KB, whereas the full package
  // document can be tens of MB, too much to parse within the CPU time limit.
  const latestResponse = await fetch(`${REGISTRY_URL}/${packageName}/latest`);
  if (latestResponse.ok) {
    return readVersionMetadata(await latestResponse.json<VersionManifest>());
  }
  if (latestResponse.status !== 404) {
    throw new Error(`npm registry responded with ${latestResponse.status}`);
  }

  // The package does not exist, or has no "latest" tag (an unpublished package
  // for example): the full package document tells which one.
  const packageResponse = await fetch(`${REGISTRY_URL}/${packageName}`);
  if (!packageResponse.ok) {
    throw new Error(`npm registry responded with ${packageResponse.status}`);
  }
  const packageDocument = await packageResponse.json<{
    'dist-tags'?: { latest?: string };
    versions?: Record<string, VersionManifest>;
  }>();
  const latestVersionName = packageDocument['dist-tags']?.latest;
  return readVersionMetadata(
    latestVersionName ? packageDocument.versions?.[latestVersionName] : undefined,
  );
};

// The publish date of each version. The npm registry only has them in the full
// package document (30 MB for some packages, too much to parse within the CPU
// time limit), whereas deps.dev lists the versions with their dates only.
const fetchReleaseDates = async (
  packageName: string,
): Promise<Record<string, string> | undefined> => {
  const response = await fetch(`${DEPS_DEV_URL}/${encodeURIComponent(packageName)}`);
  if (!response.ok) {
    throw new Error(`deps.dev responded with ${response.status}`);
  }
  const { versions = [] } = await response.json<DepsDevPackage>();
  const releaseDates: Record<string, string> = {};
  for (const { versionKey, publishedAt } of versions) {
    if (versionKey?.version && publishedAt) {
      releaseDates[versionKey.version] = publishedAt;
    }
  }
  return releaseDates;
};

const fetchNpmMetadata = async (packageName: string): Promise<NpmMetadata> => {
  const [versionMetadata, typesResponse, releaseDatesByVersion] = await Promise.all([
    fetchLatestVersionMetadata(packageName),
    fetch(`${REGISTRY_URL}/${getTypesPackageName(packageName)}`, { method: 'HEAD' }),
    // The release dates are optional: the chart is drawn without them.
    fetchReleaseDates(packageName).catch(error => {
      console.warn(`Failed to fetch release dates of ${packageName}`, error);
      return undefined;
    }),
  ]);
  return {
    definitivelyTyped: typesResponse.status === 200,
    ...versionMetadata,
    releaseDatesByVersion,
  };
};

const handleNpmMetadata = async (
  request: Request,
  ctx: ExecutionContext,
): Promise<Response> => {
  const url = new URL(request.url);
  const packageName = url.searchParams.get('packageName');
  if (!packageName || !PACKAGE_NAME_PATTERN.test(packageName)) {
    return new Response('Invalid packageName', { status: 400 });
  }

  // Only packageName is part of the cache key, so extra query parameters do
  // not bypass the cache.
  const cacheKey = new Request(
    `${url.origin}${url.pathname}?packageName=${encodeURIComponent(packageName)}`,
  );
  const cache = caches.default;
  const cachedResponse = await cache.match(cacheKey);
  if (cachedResponse) {
    return cachedResponse;
  }

  let metadata: NpmMetadata;
  try {
    metadata = await fetchNpmMetadata(packageName);
  } catch (error) {
    console.error(`Failed to fetch npm metadata of ${packageName}`, error);
    return new Response('Unknown error', { status: 500 });
  }

  const response = Response.json(metadata, {
    headers: { 'Cache-Control': `public, max-age=${CACHE_SECONDS}` },
  });
  ctx.waitUntil(cache.put(cacheKey, response.clone()));
  return response;
};

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname === '/api/npm-metadata') {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response('Method not allowed', {
          status: 405,
          headers: { Allow: 'GET, HEAD' },
        });
      }
      return handleNpmMetadata(request, ctx);
    }

    if (pathname.startsWith('/api/')) {
      return new Response('Not found', { status: 404 });
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
