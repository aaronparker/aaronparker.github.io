const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const repoRoot = path.resolve(__dirname, '..');
const fixturePath = path.join(repoRoot, 'baseline', 'site-regression-fixture.json');
const metadataFixturePath = path.join(repoRoot, 'baseline', 'site-metadata-fixture.json');
const siteRoot = path.resolve(repoRoot, optionValue('--site', '_site'));
const baseUrl = normalizeBaseUrl(optionValue('--baseurl', ''));
const updateFixture = process.argv.includes('--update-fixture');
const siteOrigin = 'https://stealthpuppy.com';
const postsPerPage = 12;

function optionValue(option, defaultValue) {
  const index = process.argv.indexOf(option);
  return index < 0 ? defaultValue : process.argv[index + 1];
}

function normalizeBaseUrl(value) {
  const pathValue = value.trim().replace(/^\/+|\/+$/g, '');
  return pathValue ? `/${pathValue}` : '';
}

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });
}

function routeFromFile(filePath) {
  const relativePath = path.relative(siteRoot, filePath).split(path.sep).join('/');
  if (relativePath === 'index.html') return '/';
  if (relativePath.endsWith('/index.html')) {
    return `/${relativePath.slice(0, -'/index.html'.length)}/`;
  }
  return `/${relativePath}`;
}

function decodeEntities(value) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)]
    .map((match) => [match[1].toLowerCase(), decodeEntities(match[2] ?? match[3] ?? match[4])]));
}

function tags(source, name) {
  const markup = source.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
  return [...markup.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((match) => match[0]);
}

function normalizeUrlToRoute(value, expectedOrigin = siteOrigin) {
  const url = new URL(value, `${expectedOrigin}/`);
  assert.equal(url.origin, expectedOrigin, `Expected URL origin ${expectedOrigin}, got ${url.origin}: ${value}`);
  let pathname = decodeURIComponent(url.pathname);
  if (baseUrl) {
    assert.ok(
      pathname === baseUrl || pathname.startsWith(`${baseUrl}/`),
      `URL is missing base URL ${baseUrl}: ${value}`,
    );
    pathname = pathname.slice(baseUrl.length) || '/';
  }
  return pathname;
}

function routeFromInternalUrl(value, sourceRoute, pathPrefix = baseUrl) {
  const url = new URL(value, `${siteOrigin}${pathPrefix}${sourceRoute}`);
  if (url.origin !== siteOrigin) return null;

  let pathname = decodeURIComponent(url.pathname);
  const hasBaseUrl = !pathPrefix || pathname === pathPrefix || pathname.startsWith(`${pathPrefix}/`);
  const absoluteProductionUrl = /^(?:https?:)?\/\//i.test(value);
  if (pathPrefix && pathname === pathPrefix) pathname = '/';
  else if (pathPrefix && pathname.startsWith(`${pathPrefix}/`)) pathname = pathname.slice(pathPrefix.length);
  return {
    pathname,
    query: url.search,
    hash: decodeURIComponent(url.hash.slice(1)),
    missingBaseUrl: !hasBaseUrl && !absoluteProductionUrl,
  };
}

function isPaginationRoute(route) {
  return /^\/\d+\/$/.test(route);
}

function expectedAbsoluteUrl(route) {
  return new URL(`${baseUrl}${route}`, `${siteOrigin}/`).href;
}

function sorted(values) {
  return [...values].sort((a, b) => a.localeCompare(b));
}

function equalSorted(label, actual, expected) {
  assert.deepEqual(sorted(actual), sorted(expected), `${label} changed`);
}

function compareInternalLinkFailures(actual, expected) {
  const counts = (items) => {
    const result = new Map();
    for (const item of items) {
      const key = JSON.stringify(item);
      result.set(key, (result.get(key) || 0) + 1);
    }
    return result;
  };
  const actualCounts = counts(actual);
  const expectedCounts = counts(expected);
  const additions = [];
  const resolved = [];

  for (const [key, count] of actualCounts) {
    const difference = count - (expectedCounts.get(key) || 0);
    for (let index = 0; index < difference; index += 1) additions.push(JSON.parse(key));
  }
  for (const [key, count] of expectedCounts) {
    const difference = count - (actualCounts.get(key) || 0);
    for (let index = 0; index < difference; index += 1) resolved.push(JSON.parse(key));
  }

  assert.equal(
    additions.length + resolved.length,
    0,
    [
      'Generated internal-link failures changed; do not add new broken links.',
      `New: ${JSON.stringify(additions.slice(0, 10))}`,
      `Resolved: ${JSON.stringify(resolved.slice(0, 10))}`,
    ].join(' '),
  );
}

function readSite() {
  assert.ok(fs.existsSync(siteRoot), `Generated site not found at ${siteRoot}; build Jekyll first.`);

  const files = walk(siteRoot);
  const htmlFiles = files.filter((filePath) => filePath.endsWith('.html'));
  const pageFiles = new Map(htmlFiles.map((filePath) => [routeFromFile(filePath), filePath]));
  assert.equal(pageFiles.size, htmlFiles.length, 'Multiple HTML files map to the same route.');

  const pages = new Map([...pageFiles].map(([route, filePath]) => [
    route,
    fs.readFileSync(filePath, 'utf8'),
  ]));
  const pageIds = new Map([...pages].map(([route, html]) => [
    route,
    new Set([...html.matchAll(/\bid=["']([^"']+)["']/gi)].map((match) => decodeEntities(match[1]))),
  ]));
  const searchIndexPath = path.join(siteRoot, 'assets', 'js', 'search-index.json');
  const searchIndex = JSON.parse(fs.readFileSync(searchIndexPath, 'utf8'));
  const postRoutes = searchIndex.map((post) => normalizeUrlToRoute(post.url));
  assert.equal(new Set(postRoutes).size, postRoutes.length, 'Search index contains duplicate post routes.');

  const articlePages = [...pages]
    .filter(([, html]) => /itemprop=["']articleBody["']/i.test(html))
    .map(([route]) => route);

  const redirects = {};
  for (const [route, html] of pages) {
    const refresh = tags(html, 'meta')
      .map(attributes)
      .find((attrs) => attrs['http-equiv']?.toLowerCase() === 'refresh');
    if (!refresh) continue;

    const target = refresh.content?.match(/(?:^|;)\s*url\s*=\s*['"]?(.+?)['"]?\s*$/i)?.[1];
    assert.ok(target, `Redirect page ${route} has no refresh target.`);
    redirects[route] = normalizeUrlToRoute(target);
  }

  const sitemapPath = path.join(siteRoot, 'sitemap.xml');
  const sitemapSource = fs.readFileSync(sitemapPath, 'utf8');
  const sitemapRoutes = [...sitemapSource.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((match) => normalizeUrlToRoute(decodeEntities(match[1])));
  assert.equal(new Set(sitemapRoutes).size, sitemapRoutes.length, 'Sitemap contains duplicate routes.');

  const feedPath = path.join(siteRoot, 'feed.xml');
  const feedSource = fs.readFileSync(feedPath, 'utf8');
  const feedEntries = [...feedSource.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/gi)]
    .map((match) => {
      const link = tags(match[1], 'link').map(attributes)
        .find((attrs) => attrs.rel?.toLowerCase() === 'alternate');
      assert.ok(link?.href, 'An Atom entry is missing its alternate link.');
      return normalizeUrlToRoute(link.href);
    });
  const feedSelf = tags(feedSource, 'link').map(attributes)
    .find((attrs) => attrs.rel?.toLowerCase() === 'self');

  const canonicals = new Map();
  const missingCanonicals = [];
  for (const [route, html] of pages) {
    const links = tags(html, 'link').map(attributes)
      .filter((attrs) => attrs.rel?.toLowerCase().split(/\s+/).includes('canonical'));
    if (!links.length) {
      missingCanonicals.push(route);
    } else {
      assert.equal(links.length, 1, `${route} has ${links.length} canonical links.`);
      canonicals.set(route, links[0].href);
    }
  }

  const postAnchors = {};
  for (const route of articlePages) {
    const html = pages.get(route);
    postAnchors[route] = [...html.matchAll(/<h[1-6]\b[^>]*\bid=["']([^"']+)["']/gi)]
      .map((match) => decodeEntities(match[1]));
  }

  const paginationRoutes = sorted([...pages.keys()].filter(isPaginationRoute))
    .sort((left, right) => Number(left.slice(1, -1)) - Number(right.slice(1, -1)));

  const internalLinkFailures = [];
  for (const [sourceRoute, html] of pages) {
    for (const tag of tags(html, 'a')) {
      const href = attributes(tag).href;
      if (!href || /^(?:mailto:|tel:|javascript:|data:)/i.test(href)) continue;

      let target;
      try {
        target = routeFromInternalUrl(href, sourceRoute);
      } catch {
        internalLinkFailures.push({ source: sourceRoute, href, issue: 'invalid-url' });
        continue;
      }
      if (!target) continue;

      const route = target.pathname;
      const normalizedHref = `${route}${target.query}${target.hash ? `#${target.hash}` : ''}`;
      const routeCandidates = [route, route.endsWith('/') ? `${route}index.html` : `${route}/`];
      const matchedRoute = routeCandidates.find((candidate) => pageFiles.has(candidate));
      const resolvedFile = path.resolve(siteRoot, `.${route}`);
      const isInsideSite = resolvedFile.startsWith(`${siteRoot}${path.sep}`);
      const matchedFile = isInsideSite && fs.existsSync(resolvedFile) && fs.statSync(resolvedFile).isFile();

      if (!matchedRoute && !matchedFile) {
        internalLinkFailures.push({ source: sourceRoute, href: normalizedHref, issue: 'missing-route' });
      } else if (target.missingBaseUrl) {
        internalLinkFailures.push({ source: sourceRoute, href: normalizedHref, issue: 'missing-baseurl' });
      } else if (target.hash && matchedRoute && !pageIds.get(matchedRoute).has(target.hash)) {
        internalLinkFailures.push({
          source: sourceRoute,
          href: normalizedHref,
          issue: `missing-anchor:${target.hash}`,
        });
      }
    }
  }
  internalLinkFailures.sort((left, right) => (
    JSON.stringify(left).localeCompare(JSON.stringify(right))
  ));

  return {
    pages,
    pageFiles,
    pageIds,
    postRoutes,
    searchIndex,
    articlePages: sorted(articlePages),
    redirects,
    sitemapRoutes,
    feedEntries,
    feedSelf,
    canonicals,
    missingCanonicals,
    postAnchors,
    paginationRoutes,
    internalLinkFailures,
  };
}

function captureFixture(site) {
  const postRouteSet = new Set(site.postRoutes);
  const paginationRouteSet = new Set(site.paginationRoutes);
  const staticRoutes = sorted([...site.pages.keys()].filter((route) => (
    !postRouteSet.has(route) && !paginationRouteSet.has(route)
  )));
  const staticSitemapRoutes = sorted(site.sitemapRoutes.filter((route) => (
    !postRouteSet.has(route) && !isPaginationRoute(route)
  )));

  return {
    schemaVersion: 1,
    siteOrigin,
    postsPerPage,
    canonicalExemptions: sorted(site.missingCanonicals),
    staticRoutes,
    redirects: Object.fromEntries(Object.entries(site.redirects).sort(([a], [b]) => a.localeCompare(b))),
    postAnchors: Object.fromEntries(Object.entries(site.postAnchors).sort(([a], [b]) => a.localeCompare(b))),
    staticSitemapRoutes,
    legacyInternalLinkExceptions: site.internalLinkFailures,
  };
}

function cardRoutes(html) {
  return tags(html, 'a')
    .map(attributes)
    .filter((attrs) => attrs.class?.split(/\s+/).includes('post-card__title'))
    .map((attrs) => normalizeUrlToRoute(attrs.href));
}

function checkMetadata(pages, fixtures, absoluteUrl) {
  assert.ok(Array.isArray(fixtures) && fixtures.length, 'Representative metadata fixture is empty or invalid.');

  for (const fixture of fixtures) {
    const html = pages.get(fixture.route);
    assert.ok(html, `Representative metadata page is missing: ${fixture.route}`);

    const titleTags = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/gi)];
    assert.equal(titleTags.length, 1, `Expected one title on representative page ${fixture.route}.`);
    assert.equal(decodeEntities(titleTags[0][1].trim()), fixture.title, `Unexpected title on ${fixture.route}.`);

    const metaTags = tags(html, 'meta').map(attributes);
    for (const [isAbsolute, expectedValues] of [[false, fixture.meta], [true, fixture.absoluteMeta]]) {
      assert.ok(expectedValues && typeof expectedValues === 'object' && !Array.isArray(expectedValues),
        `Invalid metadata fixture on ${fixture.route}.`);
      for (const [selector, value] of Object.entries(expectedValues)) {
        const separator = selector.indexOf(':');
        const attribute = selector.slice(0, separator);
        const name = selector.slice(separator + 1);
        assert.ok(separator > 0 && name && ['name', 'property'].includes(attribute),
          `Invalid metadata selector ${selector} on ${fixture.route}.`);
        const matches = metaTags.filter((attrs) => attrs[attribute]?.toLowerCase() === name.toLowerCase());
        assert.equal(matches.length, 1, `Expected one metadata tag ${selector} on ${fixture.route}.`);
        const expected = isAbsolute ? absoluteUrl(value) : value;
        assert.equal(matches[0].content, expected, `Unexpected metadata ${selector} on ${fixture.route}.`);
      }
    }
  }
}

function checkSite(site, fixture) {
  assert.equal(fixture.schemaVersion, 1, 'Unsupported compatibility fixture version.');
  assert.equal(fixture.siteOrigin, siteOrigin, 'Fixture site origin changed unexpectedly.');
  assert.equal(fixture.postsPerPage, postsPerPage, 'Pagination size changed; review and update the test contract.');

  const postRouteSet = new Set(site.postRoutes);
  const paginationRouteSet = new Set(site.paginationRoutes);
  const actualStaticRoutes = [...site.pages.keys()].filter((route) => (
    !postRouteSet.has(route) && !paginationRouteSet.has(route)
  ));
  equalSorted('Static route manifest', actualStaticRoutes, fixture.staticRoutes);
  for (const route of Object.keys(fixture.postAnchors)) {
    assert.ok(site.articlePages.includes(route), `Existing article route is missing: ${route}`);
  }
  equalSorted('Article route output and search index', site.articlePages, site.postRoutes);
  equalSorted('Redirect manifest routes', Object.keys(site.redirects), Object.keys(fixture.redirects));
  assert.deepEqual(site.redirects, fixture.redirects, 'Redirect destinations changed.');

  const expectedCanonicalExemptions = fixture.canonicalExemptions;
  equalSorted('Canonical exemptions', site.missingCanonicals, expectedCanonicalExemptions);
  for (const [route, canonical] of site.canonicals) {
    const canonicalRoute = site.redirects[route] || route;
    assert.equal(
      canonical,
      expectedAbsoluteUrl(canonicalRoute),
      `Unexpected canonical on ${route}`,
    );
  }

  for (const [route, expectedAnchors] of Object.entries(fixture.postAnchors)) {
    assert.deepEqual(site.postAnchors[route], expectedAnchors, `Article heading anchors changed on ${route}.`);
  }

  const postRoutesFromSitemap = site.sitemapRoutes.filter((route) => postRouteSet.has(route));
  equalSorted('Article sitemap membership', postRoutesFromSitemap, site.postRoutes);
  const staticSitemapRoutes = site.sitemapRoutes.filter((route) => (
    !postRouteSet.has(route) && !isPaginationRoute(route)
  ));
  equalSorted('Static sitemap membership', staticSitemapRoutes, fixture.staticSitemapRoutes.filter((route) => (
    !isPaginationRoute(route)
  )));
  compareInternalLinkFailures(site.internalLinkFailures, fixture.legacyInternalLinkExceptions);

  assert.equal(site.feedSelf?.href, expectedAbsoluteUrl('/feed.xml'), 'Atom self URL changed.');
  const expectedFeedRoutes = site.postRoutes.slice(0, Math.min(10, site.postRoutes.length));
  assert.deepEqual(site.feedEntries, expectedFeedRoutes, 'Atom entries do not match the newest articles.');

  const expectedTotalPages = Math.ceil(site.postRoutes.length / postsPerPage);
  const expectedPaginationRoutes = Array.from(
    { length: Math.max(0, expectedTotalPages - 1) },
    (_, index) => `/${index + 2}/`,
  );
  assert.deepEqual(site.paginationRoutes, expectedPaginationRoutes, 'Pagination routes are missing or unexpected.');
  equalSorted('Pagination sitemap membership', site.sitemapRoutes.filter(isPaginationRoute), expectedPaginationRoutes);

  const expectedRoutes = site.postRoutes;
  const postsPage = site.pages.get('/posts/');
  assert.ok(postsPage, 'The /posts/ route is missing.');
  assert.deepEqual(cardRoutes(postsPage), expectedRoutes, '/posts/ does not list every article in order.');

  for (let pageNumber = 1; pageNumber <= expectedTotalPages; pageNumber += 1) {
    const route = pageNumber === 1 ? '/' : `/${pageNumber}/`;
    const page = site.pages.get(route);
    assert.ok(page, `Pagination page ${route} is missing.`);
    const start = (pageNumber - 1) * postsPerPage;
    const expectedPageRoutes = expectedRoutes.slice(start, start + postsPerPage);
    assert.deepEqual(cardRoutes(page), expectedPageRoutes, `Pagination contents changed on ${route}.`);
  }
}

if (require.main === module) {
  const site = readSite();

  if (updateFixture) {
    const fixture = captureFixture(site);
    fs.mkdirSync(path.dirname(fixturePath), { recursive: true });
    fs.writeFileSync(fixturePath, `${JSON.stringify(fixture, null, 2)}\n`);
  }

  assert.ok(fs.existsSync(fixturePath), `Compatibility fixture is missing: ${fixturePath}`);
  assert.ok(fs.existsSync(metadataFixturePath), `Metadata fixture is missing: ${metadataFixturePath}`);
  const fixture = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));
  const metadataFixture = JSON.parse(fs.readFileSync(metadataFixturePath, 'utf8'));
  checkSite(site, fixture);
  checkMetadata(site.pages, metadataFixture, expectedAbsoluteUrl);

  console.log([
    `Site regression checks passed: ${site.pages.size} HTML routes`,
    `${site.postRoutes.length} articles`,
    `${site.paginationRoutes.length + 1} pagination pages`,
    `${site.sitemapRoutes.length} sitemap entries`,
    `${site.feedEntries.length} feed entries`,
    `${metadataFixture.length} representative metadata pages`,
    `${site.internalLinkFailures.length} recorded legacy internal-link exceptions`,
  ].join('; '));
}

module.exports = { captureFixture, checkMetadata, checkSite, routeFromInternalUrl };
