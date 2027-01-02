const { test } = require('node:test');
const assert = require('node:assert/strict');
const { captureFixture, checkSite, routeFromInternalUrl } = require('../scripts/site-regression-check');

function makeSite(count) {
  const postRoutes = Array.from({ length: count }, (_, index) => `/article-${index + 1}/`);
  const paginationRoutes = Array.from({ length: Math.ceil(count / 12) - 1 }, (_, index) => `/${index + 2}/`);
  const cards = (routes) => routes.map((route) => `<a class="post-card__title" href="${route}">Article</a>`).join('');
  const pages = new Map([
    ['/', cards(postRoutes.slice(0, 12))],
    ['/posts/', cards(postRoutes)],
    ...postRoutes.map((route) => [route, '<article></article>']),
    ...paginationRoutes.map((route, index) => [route, cards(postRoutes.slice((index + 1) * 12, (index + 2) * 12))]),
  ]);
  return {
    pages,
    postRoutes,
    articlePages: [...postRoutes],
    postAnchors: Object.fromEntries(postRoutes.map((route) => [route, ['heading']])),
    paginationRoutes,
    sitemapRoutes: ['/', '/posts/', ...postRoutes, ...paginationRoutes],
    redirects: {},
    canonicals: new Map(),
    missingCanonicals: [],
    internalLinkFailures: [],
    feedSelf: { href: 'https://stealthpuppy.com/feed.xml' },
    feedEntries: postRoutes.slice(0, 10),
  };
}

function baseline() {
  const fixture = captureFixture(makeSite(13));
  // Fixtures captured before pagination became dynamic include numbered sitemap routes.
  fixture.staticSitemapRoutes.push('/2/');
  return fixture;
}

test('new articles and a new pagination page preserve baseline compatibility', () => {
  const fixture = baseline();
  assert.ok(!captureFixture(makeSite(13)).staticSitemapRoutes.includes('/2/'));
  checkSite(makeSite(13), fixture);
  checkSite(makeSite(25), fixture);
});

test('a baseline article cannot disappear when the archive changes', () => {
  assert.throws(() => checkSite(makeSite(12), baseline()), /Existing article route is missing/);
});

test('pagination sitemap must contain exactly the dynamically expected pages', () => {
  const fixture = baseline();
  const missing = makeSite(25);
  missing.sitemapRoutes = missing.sitemapRoutes.filter((route) => route !== '/3/');
  assert.throws(() => checkSite(missing, fixture), /Pagination sitemap membership/);
  const unexpected = makeSite(25);
  unexpected.sitemapRoutes.push('/4/');
  assert.throws(() => checkSite(unexpected, fixture), /Pagination sitemap membership/);
});

test('base-path checks distinguish local links from explicit production URLs', () => {
  const resolve = (href) => routeFromInternalUrl(href, '/articles/', '/ci-base');
  assert.deepEqual(resolve('/ci-base/about/#team'), {
    pathname: '/about/', query: '', hash: 'team', missingBaseUrl: false,
  });
  assert.equal(resolve('/about/').missingBaseUrl, true);
  assert.equal(resolve('/ci-base-other/about/').missingBaseUrl, true);
  assert.equal(resolve('../../about/').missingBaseUrl, true);
  assert.equal(resolve('https://stealthpuppy.com/about/').missingBaseUrl, false);
  assert.equal(resolve('//stealthpuppy.com/about/').missingBaseUrl, false);
  assert.equal(resolve('https://example.org/about/'), null);
});
