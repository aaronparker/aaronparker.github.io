const { test } = require('node:test');
const assert = require('node:assert/strict');
const { checkMetadata } = require('../scripts/site-regression-check');

const fixture = [{
  route: '/article/',
  title: 'Article | Site',
  meta: {
    'name:description': 'A & B',
    'property:og:title': 'Article',
    'property:article:published_time': '2026-05-11T10:00:00+10:00',
  },
  absoluteMeta: {
    'property:og:url': '/article/',
    'property:og:image': '/image.jpg',
  },
}];

function markup(baseUrl = '') {
  return `<html><head>
    <title>Article | Site</title>
    <meta name="description" content="A &amp; B">
    <meta property="og:title" content="Article">
    <meta property="article:published_time" content="2026-05-11T10:00:00+10:00">
    <meta property="og:url" content="https://stealthpuppy.com${baseUrl}/article/">
    <meta property="og:image" content="https://stealthpuppy.com${baseUrl}/image.jpg">
  </head></html>`;
}

function check(html, baseUrl = '') {
  return checkMetadata(
    new Map([['/article/', html]]),
    fixture,
    (route) => `https://stealthpuppy.com${baseUrl}${route}`,
  );
}

test('accepts expected metadata at root and a non-empty base URL', () => {
  check(markup());
  check(markup('/ci-base'), '/ci-base');
});

for (const [label, from, to] of [
  ['title', '<title>Article | Site</title>', '<title>Changed</title>'],
  ['description', 'content="A &amp; B"', 'content="Wrong"'],
  ['social title', 'property="og:title" content="Article"', 'property="og:title" content="Wrong"'],
  ['publication time', 'content="2026-05-11T10:00:00+10:00"', 'content="2026-05-12T10:00:00+10:00"'],
  ['social URL', 'content="https://stealthpuppy.com/article/"', 'content="https://stealthpuppy.com/wrong/"'],
  ['social image', 'content="https://stealthpuppy.com/image.jpg"', 'content="https://stealthpuppy.com/wrong.jpg"'],
]) {
  test(`rejects changed ${label}`, () => {
    const html = markup();
    assert.ok(html.includes(from), `Missing mutation target for ${label}`);
    assert.throws(() => check(html.replace(from, to)), /metadata|title/i);
  });
}

test('rejects missing and duplicate metadata', () => {
  const tag = '<meta property="og:title" content="Article">';
  assert.throws(() => check(markup().replace(tag, '')), /metadata/i);
  assert.throws(() => check(markup().replace(tag, `${tag}${tag}`)), /metadata/i);
});

test('rejects social URLs that omit the configured base URL', () => {
  assert.throws(() => check(markup(), '/ci-base'), /metadata.*og:url/i);
});

test('rejects a missing representative page or empty fixture', () => {
  assert.throws(() => checkMetadata(new Map(), fixture, (route) => route), /representative/i);
  assert.throws(() => checkMetadata(new Map(), [], (route) => route), /fixture/i);
});
