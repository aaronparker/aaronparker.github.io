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

async function contrastRatio(locator, property) {
  return locator.evaluate((el, foreground) => {
    const style = getComputedStyle(el);
    const context = document.createElement('canvas').getContext('2d');
    const luminance = (color) => {
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      const channels = Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3)
        .map((value) => value / 255)
        .map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
      return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
    };
    const colors = [luminance(style[foreground]), luminance(style.backgroundColor)].sort((a, b) => b - a);
    return (colors[0] + 0.05) / (colors[1] + 0.05);
  }, property);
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
  test(`About portrait doubles Home dimensions and wraps text at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const portrait = page.locator('img[src$="/aaronparker-drawing.jpeg"]');
    const homeBounds = await portrait.boundingBox();
    const source = await portrait.getAttribute('src');
    const size = width < 640 ? 112 : 128;
    expect(homeBounds.width).toBe(size);
    expect(homeBounds.height).toBe(size);

    await page.getByRole('link', { name: 'More about me' }).click();
    await expect(page).toHaveURL('/about/');
    await expect(portrait).toHaveAttribute('src', source);
    const aboutBounds = await portrait.boundingBox();
    const headerBounds = await page.locator('.about-page > header').boundingBox();
    expect(aboutBounds.width).toBe(size * 2);
    expect(aboutBounds.height).toBe(size * 2);
    expect(aboutBounds.x + aboutBounds.width).toBeCloseTo(headerBounds.x + headerBounds.width, 1);
    await expect(portrait).toHaveCSS('view-transition-name', 'none');
    await expect(portrait.locator('..')).toHaveCSS('float', 'right');
    if (width >= 640) {
      const line = await page.locator('.post-content > p').first().evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const rect = range.getClientRects()[0];
        return { right: rect.right, top: rect.top };
      });
      expect(line.right).toBeLessThan(aboutBounds.x);
      expect(line.top).toBeLessThan(aboutBounds.y + aboutBounds.height);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test('Community review does not inherit the About portrait', async ({ page }) => {
  await page.goto('/community_review/');
  await expect(page.getByRole('heading', { name: 'Community review', exact: true })).toBeVisible();
  await expect(page.locator('img[src$="/aaronparker-drawing.jpeg"]')).toHaveCount(0);
});

for (const width of [393, 1440]) {
  test(`Connect menu icons share aligned dimensions at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    if (width < 900) await page.getByRole('button', { name: 'Open navigation', exact: true }).click();
    const connect = page.locator(width < 900 ? '.connect-menu--mobile' : '.connect-menu--desktop');
    if (width >= 900) await connect.locator('summary').click();
    for (const theme of ['', 'dark', 'accessible']) {
      await page.evaluate((value) => {
        document.documentElement.classList.remove('dark', 'accessible');
        if (value) document.documentElement.classList.add(value);
      }, theme);
      const icons = await connect.locator('a.sidebar__social-link svg:visible').evaluateAll((elements) =>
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
      expect(icons.length).toBeGreaterThan(0);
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

for (const width of [320, 899, 900, 1440]) {
  test(`Archive and Connect navigation work at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const mobile = width < 900;
    const menuToggle = page.getByRole('button', { name: 'Open navigation' });
    if (mobile) await menuToggle.click();
    else await expect(page.locator('#sidebar-toggle')).toBeHidden();
    const navigation = page.getByRole('navigation', { name: mobile ? 'Site navigation' : 'Main navigation' });
    const links = navigation.locator(mobile ? '.sidebar__primary > a' : ':scope > a');
    await expect(links.nth(2)).toHaveText('Projects');
    await expect(links.nth(3)).toHaveText('Archive');
    await expect(links.nth(3)).toHaveAttribute('href', '/archive/');
    if (!mobile) {
      const bounds = await page.evaluate(() => ({
        navigation: document.querySelector('.topbar__primary').getBoundingClientRect().right,
        actions: document.querySelector('.topbar__actions').getBoundingClientRect().left,
      }));
      expect(bounds.navigation).toBeLessThanOrEqual(bounds.actions);
    }
    const connect = page.locator(mobile ? '.connect-menu--mobile' : '.connect-menu--desktop');
    const trigger = connect.locator('summary');
    if (mobile) {
      await expect(connect).toHaveAttribute('open', '');
      await expect(connect.getByRole('link', { name: 'GitHub' })).toBeVisible();
    }
    await trigger.focus();
    if (mobile) {
      await page.keyboard.press('Enter');
      await expect(connect).not.toHaveAttribute('open', '');
    }
    await page.keyboard.press('Enter');
    await expect(connect).toHaveAttribute('open', '');
    const social = connect.getByRole('navigation', { name: 'Connect' });
    await expect(social.getByRole('link')).toHaveText(['GitHub', 'LinkedIn', 'Bluesky', 'Ko-fi', 'Spotify', 'RSS Feed']);
    await expect(social.getByRole('link', { name: 'RSS Feed' })).toHaveAttribute('href', '/feed.xml');
    if (mobile) {
      const panel = await navigation.boundingBox();
      const firstLink = await links.first().boundingBox();
      const lastLink = await social.getByRole('link', { name: 'RSS Feed' }).boundingBox();
      expect(firstLink.y - panel.y).toBeGreaterThanOrEqual(16);
      expect(panel.y + panel.height - (lastLink.y + lastLink.height)).toBeGreaterThanOrEqual(16);
    }
    await page.keyboard.press('Tab');
    await expect(social.getByRole('link', { name: 'GitHub' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(connect).not.toHaveAttribute('open', '');
    await expect(trigger).toBeFocused();
    if (mobile) {
      await page.keyboard.press('Escape');
      await expect(menuToggle).toBeFocused();
    }

    if (mobile) {
      await menuToggle.click();
      await expect(connect).toHaveAttribute('open', '');
    } else {
      await trigger.click();
    }
    await page.locator('main').click({ position: { x: 10, y: 10 } });
    await expect(connect).not.toHaveAttribute('open', '');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test('Connect restores focus when search opens and when the layout changes', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const connect = page.locator('.connect-menu--desktop');
  const trigger = connect.locator('summary');
  await trigger.click();
  await connect.getByRole('link', { name: 'GitHub' }).focus();
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('dialog', { name: 'Search' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await trigger.click();
  await connect.getByRole('link', { name: 'GitHub' }).focus();
  await page.setViewportSize({ width: 899, height: 900 });
  await expect(connect).not.toHaveAttribute('open', '');
  await expect(page.getByRole('button', { name: 'Open navigation' })).toBeFocused();
});

test('resizing to desktop closes the mobile menu and restores visible focus', async ({ page }) => {
  await page.setViewportSize({ width: 899, height: 900 });
  await page.goto('/');
  const toggle = page.locator('#sidebar-toggle');
  await toggle.click();
  await expect(page.locator('#sidebar')).toBeVisible();
  await page.setViewportSize({ width: 900, height: 900 });
  await expect(toggle).toBeHidden();
  await expect(page.locator('#sidebar')).toBeHidden();
  await expect(page.locator('.topbar__primary a').first()).toBeFocused();

  await page.setViewportSize({ width: 899, height: 900 });
  await toggle.focus();
  await page.setViewportSize({ width: 900, height: 900 });
  await expect(page.locator('.topbar__primary a').first()).toBeFocused();
  await page.setViewportSize({ width: 899, height: 900 });
  await expect(toggle).toBeFocused();
});

for (const width of [390, 1440]) {
  test(`topbar color feedback follows control states at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/archive/');
    await page.addStyleTag({ content: '* { transition: none !important; }' });
    const search = page.getByRole('button', { name: 'Search', exact: true });
    const menu = page.locator('#sidebar-toggle');
    const connect = page.locator(width < 900 ? '.connect-menu--mobile' : '.connect-menu--desktop');
    const trigger = connect.locator('summary');

    for (const theme of ['', 'theme-green', 'dark', 'dark theme-orange', 'accessible']) {
      await page.evaluate((value) => {
        document.documentElement.classList.remove('dark', 'accessible', 'theme-green', 'theme-orange');
        if (value) document.documentElement.classList.add(...value.split(' '));
      }, theme);
      await search.hover();
      const searchColors = await contrastRatio(search, 'color');
      expect(searchColors, `${theme || 'light'} search hover contrast`).toBeGreaterThanOrEqual(3);
      await page.keyboard.press('Tab');
      await search.focus();
      await assertFocusIndicator(search);

      if (width >= 900) {
        const active = page.locator('.topbar__link--active');
        await expect(active).toHaveCSS('text-decoration-line', 'underline');
        expect(await contrastRatio(active, 'textDecorationColor'), `${theme || 'light'} active underline contrast`).toBeGreaterThanOrEqual(3);
      }

      if (width < 900) {
        await menu.click();
        await expect(menu).toHaveAttribute('aria-expanded', 'true');
        const active = page.locator('.sidebar__primary .sidebar__nav-link--active');
        await expect(active).toHaveCSS('text-decoration-line', 'underline');
        expect(await contrastRatio(active, 'textDecorationColor'), `${theme || 'light'} active underline contrast`).toBeGreaterThanOrEqual(3);
        await page.mouse.move(0, 100);
        const menuOpen = await menu.evaluate((el) => {
          const style = getComputedStyle(el);
          return { background: style.backgroundColor, shadow: style.boxShadow };
        });
        expect(theme === 'accessible' ? menuOpen.shadow !== 'none' : menuOpen.background !== 'rgba(0, 0, 0, 0)').toBe(true);
      }

      if (width >= 900) await trigger.click();
      await expect(connect).toHaveAttribute('open', '');
      if (width < 900) await trigger.focus();
      await page.mouse.move(0, 100);
      const connectOpen = await trigger.evaluate((el) => {
        const style = getComputedStyle(el);
        return { background: style.backgroundColor, shadow: style.boxShadow };
      });
      expect(theme === 'accessible' ? connectOpen.shadow !== 'none' : connectOpen.background !== 'rgba(0, 0, 0, 0)').toBe(true);
      await page.keyboard.press('Escape');
      if (width < 900) await page.keyboard.press('Escape');
    }
  });
}

for (const width of [390, 1440]) {
  test(`Connect hover contrast remains readable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.addStyleTag({ content: '* { transition: none !important; }' });
    if (width < 900) await page.getByRole('button', { name: 'Open navigation' }).click();
    const connect = page.locator(width < 900 ? '.connect-menu--mobile' : '.connect-menu--desktop');
    const trigger = connect.locator('summary');
    if (width >= 900) await trigger.click();
    for (const theme of ['', 'dark', 'accessible']) {
      await page.evaluate((value) => {
        document.documentElement.classList.remove('dark', 'accessible');
        if (value) document.documentElement.classList.add(value);
      }, theme);
      for (const element of [trigger, connect.getByRole('link', { name: 'GitHub' })]) {
        await element.hover();
        const contrast = await element.evaluate((el) => {
          const style = getComputedStyle(el);
          const context = document.createElement('canvas').getContext('2d');
          const luminance = (color) => {
            context.fillStyle = color;
            context.fillRect(0, 0, 1, 1);
            const values = Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3).map((value) => value / 255);
            const channels = values.map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
            return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
          };
          const colors = [luminance(style.color), luminance(style.backgroundColor)].sort((a, b) => b - a);
          return { ratio: (colors[0] + 0.05) / (colors[1] + 0.05), color: style.color, background: style.backgroundColor, tag: el.tagName };
        });
        expect(contrast.ratio, `${theme || 'light'} mode: ${JSON.stringify(contrast)}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
}

test('desktop navigation and content share a centered width', async ({ page }) => {
  await page.setViewportSize({ width: 1800, height: 900 });
  await page.goto('/');
  const bounds = await page.evaluate(() => {
    const header = document.querySelector('.topbar').getBoundingClientRect();
    const main = document.querySelector('.main-content').getBoundingClientRect();
    return { headerLeft: header.left, headerRight: header.right, mainLeft: main.left, mainRight: main.right, viewport: innerWidth };
  });
  expect(bounds.headerLeft).toBeCloseTo(bounds.mainLeft, 1);
  expect(bounds.headerRight).toBeCloseTo(bounds.mainRight, 1);
  expect(bounds.mainLeft).toBeCloseTo(bounds.viewport - bounds.mainRight, 1);
  expect(bounds.mainLeft).toBeGreaterThan(0);
});

for (const width of [1280, 1440, 1800]) {
  test(`article and TOC share the centered area at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(article.url);
    await page.evaluate(() => document.fonts.ready);
    const dimensions = await page.evaluate(() => {
      const main = document.querySelector('#post-main');
      const row = main.parentElement;
      const toc = document.querySelector('aside[data-toc-shell]');
      const measure = document.createElement('span');
      measure.style.cssText = 'position: absolute; width: 68ch';
      main.appendChild(measure);
      const oldWidth = measure.getBoundingClientRect().width;
      measure.remove();
      const content = main.getBoundingClientRect();
      const sidebar = toc.getBoundingClientRect();
      const container = row.getBoundingClientRect();
      return {
        oldWidth,
        contentWidth: content.width,
        contentRight: content.right,
        tocLeft: sidebar.left,
        tocRight: sidebar.right,
        innerRight: container.right - parseFloat(getComputedStyle(row).paddingRight),
        viewport: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      };
    });
    await expect(page.locator('#toc-container')).toBeVisible();
    expect(dimensions.contentWidth).toBeGreaterThan(dimensions.oldWidth);
    expect(dimensions.tocLeft - dimensions.contentRight).toBeGreaterThanOrEqual(32);
    expect(dimensions.tocRight).toBeCloseTo(dimensions.innerRight, 1);
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.viewport);
  });
}

test('homepage displays twelve posts without duplicating the next page', async ({ page }) => {
  await page.goto('/');
  const firstPage = await page.locator('#posts-container a.post-card__title').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  expect(firstPage).toHaveLength(12);
  await page.getByRole('link', { name: 'Older posts' }).click();
  const secondPage = await page.locator('#posts-container a.post-card__title').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  expect(secondPage).toHaveLength(12);
  expect(secondPage.filter((href) => firstPage.includes(href))).toEqual([]);
});

for (const [width, columns] of [[320, 1], [768, 2], [1440, 3], [1800, 3]]) {
  test(`project grid has ${columns} columns at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/projects/');
    const grid = page.locator('#project-grid');
    await expect(grid).toHaveCSS('grid-template-columns', new RegExp(`^(?:\\S+\\s+){${columns - 1}}\\S+$`));
    await page.getByRole('button', { name: 'List view' }).click();
    await expect(grid).toHaveCSS('grid-template-columns', /^\S+$/);
  });
}

for (const width of [320, 1440]) {
  test(`page headers share typography at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const headings = [];
    const descriptions = [];
    const themeColors = { light: [], dark: [], accessible: [] };
    for (const [route, title] of [
      ['/about/', 'About me'],
      ['/community/', 'Community'],
      ['/projects/', 'Projects'],
      ['/archive/', 'Archive'],
    ]) {
      await page.goto(route);
      const heading = page.getByRole('main').getByRole('heading', { level: 1 });
      await expect(heading).toHaveCount(1);
      await expect(heading).toHaveText(title);
      const header = page.getByRole('main').locator('header').filter({ has: page.getByRole('heading', { level: 1 }) });
      await expect(header).toBeVisible();
      headings.push(await heading.evaluate((element) => {
        const style = getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        return {
          font: style.fontFamily, size: style.fontSize, weight: style.fontWeight,
          lineHeight: style.lineHeight, left: rect.left,
        };
      }));
      if (route !== '/about/') {
        descriptions.push(await header.locator('p').first().evaluate((element) => {
          const style = getComputedStyle(element);
          return { font: style.fontFamily, size: style.fontSize, lineHeight: style.lineHeight };
        }));
      }
      for (const theme of Object.keys(themeColors)) {
        await page.evaluate((value) => {
          document.documentElement.classList.remove('dark', 'accessible');
          if (value !== 'light') document.documentElement.classList.add(value);
        }, theme);
        themeColors[theme].push(await heading.evaluate((element) => getComputedStyle(element).color));
      }
      await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toHaveCount(route === '/community/' ? 1 : 0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    for (const heading of headings.slice(1)) expect(heading).toEqual(headings[0]);
    for (const description of descriptions.slice(1)) expect(description).toEqual(descriptions[0]);
    for (const colors of Object.values(themeColors)) {
      for (const color of colors.slice(1)) expect(color).toBe(colors[0]);
    }
  });
}

test('Projects header preserves metadata and keyboard-accessible view controls', async ({ page }) => {
  await page.goto('/projects/');
  const header = page.getByRole('main').locator('header').filter({ has: page.getByRole('heading', { name: 'Projects', level: 1 }) });
  await expect(header).toContainText('Projects and tools for end-user computing, device management, and automation.');
  await expect(header).toContainText(/Updated \w+ \d{1,2}, \d{4}/);
  const list = header.getByRole('button', { name: 'List view' });
  await list.focus();
  await assertFocusIndicator(list);
  await page.keyboard.press('Enter');
  await expect(page.locator('#project-grid')).toHaveClass(/project-list/);
  await header.getByRole('button', { name: 'Grid view' }).click();
  await expect(page.locator('#project-grid')).not.toHaveClass(/project-list/);
});

test('Projects content fills the centered shell', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/projects/');
  const sizes = await page.evaluate(() => {
    const main = document.querySelector('main');
    const container = main.firstElementChild;
    const content = container.querySelector('.post-content');
    return {
      main: main.getBoundingClientRect().width,
      container: container.getBoundingClientRect().width,
      content: content.getBoundingClientRect().width,
    };
  });
  expect(sizes.container).toBeCloseTo(sizes.main, 1);
  expect(sizes.content).toBeCloseTo(sizes.main - 80, 1);
});

for (const [route, headings] of [
  ['/about/', ['History', 'Now', 'Projects at Nerdio', 'Selected Work History', 'About stealthpuppy.com']],
  ['/community_review/', ['Awards', 'Speaking & Presentations', 'Publications']],
]) {
  for (const width of [320, 768, 1024, 1280, 1440, 1800]) {
    test(`${route} retains the page width and a usable TOC at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      const bounds = await page.evaluate(() => {
        const main = document.querySelector('main').getBoundingClientRect();
        const content = document.querySelector('.about-page').getBoundingClientRect();
        const toc = document.querySelector('aside[data-toc-shell]').getBoundingClientRect();
        return {
          viewport: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
          mainWidth: main.width,
          mainRight: main.right,
          contentWidth: content.width,
          contentRight: content.right,
          tocLeft: toc.left,
          tocRight: toc.right,
        };
      });
      expect(bounds.contentWidth).toBeCloseTo(Math.min(bounds.mainWidth, 896), 1);
      expect(bounds.scrollWidth).toBeLessThanOrEqual(bounds.viewport);
      let toc;
      if (width >= 1280) {
        toc = page.locator('#toc-container');
        await expect(toc).toBeVisible();
        expect(bounds.tocRight).toBeCloseTo(bounds.mainRight - 40, 1);
        expect(bounds.tocLeft).toBeGreaterThan(bounds.contentRight);
      } else {
        const toggle = page.getByRole('button', { name: 'On this page' });
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await toggle.click();
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        toc = page.locator('#toc-container-tablet');
      }
      await expect(toc.getByRole('link')).toHaveText(headings);
      await expect(page.locator('#markdown-toc')).toHaveCount(1);
      const link = toc.getByRole('link', { name: headings[0], exact: true });
      await expect(link).toBeVisible();
      const target = await link.getAttribute('href');
      await link.click();
      await expect(page).toHaveURL(new RegExp(`${target}$`));
      await expect(page.locator(target)).toBeVisible();
    });
  }
}

test('project cards fit a 320px viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/projects/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('mobile menu closes on outside click and preserves accent selection', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Open navigation' });
  await toggle.click();
  await page.getByRole('button', { name: 'Green theme' }).click();
  await expect(page.getByRole('button', { name: 'Green theme' })).toHaveAttribute('aria-pressed', 'true');
  await page.locator('main').click({ position: { x: 10, y: 10 } });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/theme-green/);
});

test('search opened from the navigation menu restores focus to its toggle', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Open navigation' });
  await toggle.click();
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('dialog', { name: 'Search' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
});

test('navigation closes when keyboard focus leaves its toggle', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto('/');
  const toggle = page.locator('#sidebar-toggle');
  await toggle.click();
  await page.keyboard.press('Shift+Tab');
  await expect(toggle).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('long posts retain reading progress after rendering related cards', async ({ page }) => {
  await page.goto('/evergreen-workbench-v2/');
  const progress = page.locator('#reading-progress');
  await expect(progress).not.toHaveClass(/hidden/);
  await page.evaluate(() => window.scrollTo(0, 1000));
  await expect(progress).not.toHaveCSS('transform', 'matrix(0, 0, 0, 1, 0, 0)');
});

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
