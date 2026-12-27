const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const repoRoot = path.resolve(__dirname, '..');
const siteRoot = path.join(repoRoot, '_site');
const reportDir = path.join(repoRoot, 'baseline');
const label = (process.argv[2] || 'baseline').replace(/[^a-z0-9_-]/gi, '-');

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });
}

function relativeRoute(filePath) {
  const relative = path.relative(siteRoot, filePath).split(path.sep).join('/');
  if (relative === 'index.html') return '/';
  if (relative.endsWith('/index.html')) return `/${relative.slice(0, -'/index.html'.length)}/`;
  return `/${relative}`;
}

function firstMatch(content, pattern) {
  const match = content.match(pattern);
  return match ? match[1].trim() : null;
}

function decodeXml(value) {
  return value
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&apos;', "'");
}

function inspectPage(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  return {
    route: relativeRoute(filePath),
    bytes: fs.statSync(filePath).size,
    title: decodeXml(firstMatch(content, /<title[^>]*>([\s\S]*?)<\/title>/i) || ''),
    canonical: firstMatch(content, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i),
  };
}

function gitValue(args) {
  try {
    return execFileSync('git', args, { cwd: repoRoot, encoding: 'utf8' }).trim();
  } catch {
    return null;
  }
}

if (!fs.existsSync(siteRoot)) {
  throw new Error('_site is missing. Build Jekyll before running the redesign baseline.');
}

const files = walk(siteRoot);
const htmlFiles = files.filter((filePath) => filePath.endsWith('.html'));
const pagination = htmlFiles
  .map(relativeRoute)
  .filter((route) => /^\/\d+\/$/.test(route))
  .sort((a, b) => Number(a.slice(1, -1)) - Number(b.slice(1, -1)));

const sitemapPath = path.join(siteRoot, 'sitemap.xml');
const feedPath = path.join(siteRoot, 'feed.xml');
const sitemap = fs.existsSync(sitemapPath)
  ? [...fs.readFileSync(sitemapPath, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => decodeXml(match[1]))
  : [];
const feed = fs.existsSync(feedPath)
  ? [...fs.readFileSync(feedPath, 'utf8').matchAll(/<entry>([\s\S]*?)<\/entry>/g)].length
  : 0;

const keyRoutes = [
  '/',
  '/posts/',
  '/archive/',
  '/about/',
  '/community_review/',
  '/projects/',
  '/404.html',
];

const keyPages = keyRoutes
  .map((route) => {
    const filePath = route === '/'
      ? path.join(siteRoot, 'index.html')
      : route.endsWith('/')
        ? path.join(siteRoot, route.slice(1), 'index.html')
        : path.join(siteRoot, route.slice(1));
    return fs.existsSync(filePath) ? inspectPage(filePath) : { route, missing: true };
  });

const redirects = htmlFiles
  .filter((filePath) => /<meta\s+http-equiv=["']refresh["']/i.test(fs.readFileSync(filePath, 'utf8')))
  .map(relativeRoute)
  .sort();

const result = {
  generatedAt: new Date().toISOString(),
  label,
  revision: gitValue(['rev-parse', 'HEAD']),
  branch: gitValue(['branch', '--show-current']),
  toolchain: {
    node: process.version,
    npm: execFileSync('npm', ['--version'], { encoding: 'utf8' }).trim(),
    ruby: execFileSync('ruby', ['--version'], { encoding: 'utf8' }).trim(),
    bundler: execFileSync('bundle', ['--version'], { encoding: 'utf8' }).trim(),
  },
  counts: {
    files: files.length,
    html: htmlFiles.length,
    sitemap: sitemap.length,
    feedEntries: feed,
  },
  pagination: {
    pages: pagination,
    first: pagination.length ? pagination[0] : null,
    last: pagination.length ? pagination[pagination.length - 1] : null,
  },
  keyPages,
  redirects,
  sitemapSample: sitemap.slice(0, 20),
};

fs.mkdirSync(reportDir, { recursive: true });
fs.writeFileSync(path.join(reportDir, `redesign-baseline-${label}.json`), `${JSON.stringify(result, null, 2)}\n`);

const markdown = [
  `# Redesign baseline: ${label}`,
  '',
  `Generated: ${result.generatedAt}`,
  `Revision: ${result.revision || 'unknown'}`,
  `Branch: ${result.branch || 'unknown'}`,
  '',
  '## Toolchain',
  '',
  `- Node.js: ${result.toolchain.node}`,
  `- npm: ${result.toolchain.npm}`,
  `- Ruby: ${result.toolchain.ruby}`,
  `- Bundler: ${result.toolchain.bundler}`,
  '',
  '## Output inventory',
  '',
  `- Files: ${result.counts.files}`,
  `- HTML pages: ${result.counts.html}`,
  `- Sitemap entries: ${result.counts.sitemap}`,
  `- Feed entries: ${result.counts.feedEntries}`,
  `- Pagination routes: ${result.pagination.pages.length ? result.pagination.pages.join(', ') : 'none'}`,
  '',
  '## Key routes',
  '',
  ...result.keyPages.map((page) => page.missing
    ? `- ${page.route}: missing`
    : `- ${page.route}: ${page.bytes} bytes`),
  '',
  '## Redirects',
  '',
  redirects.length ? redirects.map((route) => `- ${route}`).join('\n') : '- None detected',
  '',
];

fs.writeFileSync(path.join(reportDir, `redesign-baseline-${label}.md`), `${markdown.join('\n')}\n`);
