const fs = require('node:fs');
const path = require('node:path');
const lunr = require('lunr');
const { test: base, expect } = require('@playwright/test');

const site = path.resolve('_site');
const documents = JSON.parse(fs.readFileSync(path.join(site, 'assets/js/search-index.json'), 'utf8'));
const home = fs.readFileSync(path.join(site, 'index.html'), 'utf8');
if (!home.includes('data-baseurl=""')) throw new Error('Browser tests require a root-URL Jekyll build.');
const searchIndex = lunr(function () {
  this.ref('id');
  this.field('title', { boost: 10 });
  this.field('excerpt', { boost: 3 });
  this.field('categories');
  documents.forEach((doc) => this.add(doc));
});

// Pick an indexed homepage article with a generated TOC and a reproducible search hit.
const article = documents.find((doc) => {
  if (!doc.url.startsWith('/') || doc.url.startsWith('//') || !home.includes(`href="${doc.url}"`)) return false;
  const file = path.join(site, doc.url, 'index.html');
  if (!fs.existsSync(file) || !fs.readFileSync(file, 'utf8').includes('id="markdown-toc"')) return false;
  const query = doc.title.match(/[a-zA-Z0-9]+/g)?.join(' ');
  return query && searchIndex.search(`${query}~1`).slice(0, 8).some((hit) => hit.ref === doc.id);
});
if (!article) throw new Error('No indexed homepage article with a TOC and searchable title was found in the root build.');
const query = article.title.match(/[a-zA-Z0-9]+/g).join(' ');

const test = base.extend({
  page: async ({ page }, use) => {
    const problems = [];
    const origin = 'http://127.0.0.1:4173';
    await page.route('**/*', (route) => {
      if (new URL(route.request().url()).origin !== origin) return route.abort();
      return route.continue();
    });
    page.on('pageerror', (error) => problems.push(`Page error: ${error.message}`));
    page.on('requestfailed', (request) => {
      if (new URL(request.url()).origin === origin) {
        problems.push(`Request failed: ${request.url()} (${request.failure()?.errorText})`);
      }
    });
    page.on('response', (response) => {
      if (new URL(response.url()).origin === origin && response.status() >= 400) {
        problems.push(`HTTP ${response.status()}: ${response.url()}`);
      }
    });
    await use(page);
    expect(problems, 'Unexpected page errors or failed same-origin requests').toEqual([]);
  },
});

async function assertFocusIndicator(locator) {
  await expect(locator).toBeFocused();
  await expect(locator).toBeVisible();
  const indicator = await locator.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      focusVisible: element.matches(':focus-visible'),
      outline: style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0,
      shadow: style.boxShadow !== 'none',
    };
  });
  expect(indicator.focusVisible && (indicator.outline || indicator.shadow), 'Focused element has a visible focus indicator').toBe(true);
}

async function openSearch(page) {
  const opener = page.getByRole('button', { name: 'Search', exact: true });
  await opener.focus();
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog', { name: 'Search' });
  await expect(dialog).toBeVisible();
  const input = dialog.getByRole('searchbox', { name: 'Search posts' });
  await expect(input).toBeFocused();
  await input.fill(query);
  const result = dialog.getByRole('link', { name: article.title }).first();
  await expect(result).toBeVisible();
  await expect(result).toHaveAttribute('href', article.url);
  return { opener, dialog, result };
}

test('keyboard reaches skip link and primary navigation with focus indicators', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await assertFocusIndicator(page.getByRole('link', { name: 'Skip to main content' }));
  const mainNavigation = page.getByRole('navigation', { name: 'Main navigation' });
  const firstLink = mainNavigation.getByRole('link').first();
  for (let count = 0; count < 20 && !(await firstLink.evaluate((el) => el === document.activeElement)); count += 1) {
    await page.keyboard.press('Tab');
  }
  await assertFocusIndicator(firstLink);
});

for (const width of [393, 1440]) {
  test(`sidebar icons share aligned dimensions at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    if (width < 640) {
      await page.getByRole('button', { name: 'Open navigation', exact: true }).click();
    }
    const sidebar = page.getByRole('navigation', { name: 'Site navigation', exact: true });
    await expect(sidebar).toBeVisible();
    for (const theme of ['', 'dark', 'accessible']) {
      await page.evaluate((value) => {
        document.documentElement.classList.remove('dark', 'accessible');
        if (value) document.documentElement.classList.add(value);
      }, theme);
      const icons = await sidebar.locator('.sidebar__nav-link svg, .sidebar__social-link svg').evaluateAll((elements) =>
        elements.map((element) => {
          const rect = element.getBoundingClientRect();
          const bounds = element.getBBox();
          const matrix = element.getScreenCTM();
          return {
            width: rect.width,
            height: rect.height,
            left: rect.left,
            paintedSize: Math.max(bounds.width * matrix.a, bounds.height * matrix.d),
          };
        })
      );
      expect(icons.length).toBeGreaterThan(1);
      for (const icon of icons) {
        expect(icon.width).toBe(20);
        expect(icon.height).toBe(20);
        expect(icon.left).toBeCloseTo(icons[0].left, 1);
        expect(icon.paintedSize).toBeGreaterThan(12);
        expect(icon.paintedSize).toBeLessThanOrEqual(18);
      }
    }
  });

  test(`theme icons match sidebar dimensions at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const homeIcons = page.locator('.topbar .dark-toggle svg:visible, a[href="/posts/"] svg:visible');
    expect(await homeIcons.count()).toBeGreaterThan(1);
    for (const icon of await homeIcons.all()) {
      await expect(icon).toHaveCSS('width', '20px');
      await expect(icon).toHaveCSS('height', '20px');
    }

    await page.getByRole('button', { name: 'Search', exact: true }).click();
    const search = page.getByRole('dialog', { name: 'Search' });
    for (const icon of await search.locator('svg').all()) {
      await expect(icon).toHaveCSS('width', '20px');
      await expect(icon).toHaveCSS('height', '20px');
    }
    const input = search.getByRole('searchbox');
    const padding = await input.evaluate((element) => parseFloat(getComputedStyle(element).paddingLeft));
    expect(padding).toBeGreaterThanOrEqual(40);

    await page.goto(article.url);
    const articleIcons = page.locator('.post-meta__item svg, .post-tag-pill svg, .post-share__btn svg, .post-hero-credit__icon svg, .code-copy-btn svg, .toc-tablet__chevron svg');
    expect(await articleIcons.count()).toBeGreaterThan(3);
    for (const icon of await articleIcons.all()) {
      await expect(icon).toHaveCSS('width', '20px');
      await expect(icon).toHaveCSS('height', '20px');
    }

    await page.goto('/projects/');
    const projectIcons = page.locator('main header svg');
    expect(await projectIcons.count()).toBe(3);
    for (const icon of await projectIcons.all()) {
      await expect(icon).toHaveCSS('width', '20px');
      await expect(icon).toHaveCSS('height', '20px');
    }
  });
}

test('keyboard search returns an indexed article and restores opener focus', async ({ page }) => {
  await page.goto('/');
  const { opener, dialog } = await openSearch(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('post summary and note callouts have matching left and right borders', async ({ page }) => {
  await page.goto('/macos-apps-2026/');
  const callouts = page.locator('.post-summary, .post-content .note');
  expect(await callouts.count()).toBeGreaterThan(1);

  for (const theme of ['', 'dark', 'accessible']) {
    await page.evaluate((value) => {
      document.documentElement.classList.remove('dark', 'accessible');
      if (value) document.documentElement.classList.add(value);
    }, theme);
    for (const callout of await callouts.all()) {
      const borders = await callout.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          leftWidth: style.borderLeftWidth,
          rightWidth: style.borderRightWidth,
          leftColor: style.borderLeftColor,
          rightColor: style.borderRightColor,
        };
      });
      expect(borders.leftWidth).toBe('4px');
      expect(borders.rightWidth).toBe(borders.leftWidth);
      expect(borders.rightColor).toBe(borders.leftColor);
    }
  }
});

test('post summary, notes and code blocks have subtle screen-only shadows', async ({ page }) => {
  await page.goto('/evergreen-workbench-v2/');
  await page.locator('.post-content').evaluate((content) => {
    content.insertAdjacentHTML('beforeend', '<pre data-test="plain-code"><code>plain code</code></pre><pre class="mermaid" data-test="diagram">graph TD</pre>');
  });
  const surfaces = page.locator('.post-summary, .post-content .note, .post-content .highlighter-rouge > div.highlight, [data-test="plain-code"]');
  for (const selector of ['.post-summary', '.post-content .note', '.post-content .highlighter-rouge > div.highlight', '[data-test="plain-code"]']) {
    expect(await page.locator(selector).count()).toBeGreaterThan(0);
  }
  for (const theme of ['', 'dark', 'accessible']) {
    await page.evaluate((value) => {
      document.documentElement.classList.remove('dark', 'accessible');
      if (value) document.documentElement.classList.add(value);
    }, theme);
    for (const surface of await surfaces.all()) {
      await expect(surface).not.toHaveCSS('box-shadow', 'none');
    }
    for (const surface of await page.locator('.post-content .highlight pre, [data-test="diagram"]').all()) {
      await expect(surface).toHaveCSS('box-shadow', 'none');
    }
  }
  await page.emulateMedia({ media: 'print' });
  for (const surface of await surfaces.all()) {
    await expect(surface).toHaveCSS('box-shadow', 'none');
  }
});

test('mobile navigation opens and closes by keyboard without stranding focus', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 800 });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: /^(Open|Close) navigation$/ });
  for (let count = 0; count < 20 && !(await toggle.evaluate((el) => el === document.activeElement)); count += 1) {
    await page.keyboard.press('Tab');
  }
  await assertFocusIndicator(toggle);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(toggle).toHaveAccessibleName('Close navigation');
  const sidebar = page.getByRole('navigation', { name: 'Site navigation' });
  await expect(sidebar).toBeVisible();
  expect(await sidebar.evaluate((nav) => nav.contains(document.activeElement))).toBe(true);
  const navigation = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(navigation).toBeVisible();
  const firstLink = navigation.getByRole('link').first();
  for (let count = 0; count < 10 && !(await firstLink.evaluate((el) => el === document.activeElement)); count += 1) {
    await page.keyboard.press('Tab');
  }
  await expect(firstLink).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toHaveAccessibleName('Open navigation');
  await expect(toggle).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(toggle).not.toBeFocused();
});

for (const width of [393, 427, 768, 1024, 1280, 1440]) {
  for (const [label, route] of [['home', '/'], ['posts', '/posts/'], ['archive', '/archive/'], ['article', article.url], ['projects', '/projects/']]) {
    test(`no page-level horizontal overflow: ${label} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth,
        body: document.body.scrollWidth,
        overflowing: [...document.querySelectorAll('body *')]
          .filter((element) => {
            const rect = element.getBoundingClientRect();
            return rect.width && (rect.left < -1 || rect.right > document.documentElement.clientWidth + 1)
              && !element.closest('[aria-label="Site navigation"]');
          })
          .slice(0, 10)
          .map((element) => `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ''}`),
      }));
      expect(dimensions.document, JSON.stringify(dimensions)).toBeLessThanOrEqual(dimensions.viewport);
      expect(dimensions.body, JSON.stringify(dimensions)).toBeLessThanOrEqual(dimensions.viewport);
    });
  }
}

test('home to article and contents heading', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('main').getByRole('link', { name: article.title, exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`${article.url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
  await expect(page.getByRole('heading', { name: article.title, level: 1 })).toBeVisible();
  const toc = page.getByRole('navigation', { name: 'Table of contents' }).filter({ visible: true });
  const link = toc.getByRole('link').first();
  const href = await link.getAttribute('href');
  expect(href).toMatch(/^#.+/);
  await link.click();
  await expect(page).toHaveURL(new RegExp(`${href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
  await expect(page.locator(`[id="${href.slice(1)}"]`).first()).toBeVisible();
});

for (const route of ['/posts/', '/archive/']) {
  test(`${route} to indexed article`, async ({ page }) => {
    await page.goto(route);
    const link = page.getByRole('main').getByRole('link', { name: article.title, exact: true });
    await expect(link).toHaveAttribute('href', article.url);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`${article.url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
    await expect(page.getByRole('heading', { name: article.title, level: 1 })).toBeVisible();
  });
}

for (const category of ['automation', 'evergreen']) {
  test(`${category} category lists matching articles and reports their count`, async ({ page }) => {
    const expected = documents.filter((doc) => doc.categories.toLowerCase().split(' ').includes(category)).map((doc) => doc.url);
    expect(expected.length).toBeGreaterThan(0);
    expect(expected.length).toBeLessThan(documents.length);
    await page.goto(`/${category}/`);
    await expect(page.getByRole('main').locator('header')).toContainText(`${expected.length} articles`);
    const cards = page.getByRole('main').locator('a.post-card__title');
    await expect(cards).toHaveCount(expected.length);
    expect(await cards.evaluateAll((links) => links.map((link) => link.getAttribute('href')))).toEqual(expected);
  });
}

test('search to indexed article', async ({ page }) => {
  await page.goto('/');
  const { result } = await openSearch(page);
  await result.click();
  await expect(page).toHaveURL(new RegExp(`${article.url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
  await expect(page.getByRole('heading', { name: article.title, level: 1 })).toBeVisible();
});

test('pagination keyboard shortcut opens older posts', async ({ page }) => {
  await page.goto('/');
  const pagination = page.getByRole('navigation', { name: 'Blog pagination' });
  const older = pagination.getByRole('link', { name: 'Older posts' });
  const href = await older.getAttribute('href');
  expect(href).toBeTruthy();
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(new RegExp(`${href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
  await expect(page.getByRole('navigation', { name: 'Blog pagination' }).getByRole('link', { name: 'Newer posts' })).toBeVisible();
});

test('projects exposes the canonical Evergreen project link', async ({ page }) => {
  await page.goto('/projects/');
  const link = page.getByRole('main').getByRole('link', { name: /^Evergreen A PowerShell module/ });
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute('href', 'https://eucpilots.com/evergreen/');
});
