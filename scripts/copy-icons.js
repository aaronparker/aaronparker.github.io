#!/usr/bin/env node
// Copies specific icons from @fluentui/svg-icons and simple-icons into _includes/icons/
// Run via: npm run build:icons

const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', '_includes', 'icons');
fs.mkdirSync(outDir, { recursive: true });

// --- Fluent UI Icons (UI icons) ---
// Files are at: node_modules/@fluentui/svg-icons/icons/{name}_{size}_{regular,filled}.svg
const fluentDir = path.join(__dirname, '..', 'node_modules', '@fluentui', 'svg-icons', 'icons');

const fluentIcons = {
  'file-text': 'document_24_regular',
  'folder-open': 'open_folder_24_regular',
  'user': 'person_24_regular',
  'users': 'people_24_regular',
  'calendar': 'calendar_24_regular',
  'clock': 'clock_24_regular',
  'tag': 'tag_24_regular',
  'info': 'info_24_regular',
  'triangle-alert': 'warning_24_regular',
  'lightbulb': 'lightbulb_24_regular',
  'sun': 'weather_sunny_24_regular',
  'moon': 'weather_moon_24_regular',
  'external-link': 'arrow_up_right_24_regular',
  'menu': 'line_horizontal_3_24_regular',
  'x': 'dismiss_24_regular',
  'search': 'search_24_regular',
  'copy': 'copy_24_regular',
  'check': 'checkmark_24_regular',
  'chevron-right': 'chevron_right_24_regular',
  'eye': 'eye_24_regular',
  'house': 'home_24_regular',
  'link': 'link_24_regular',
  'file-text-filled': 'document_24_filled',
  'folder-open-filled': 'open_folder_24_filled',
  'clipboard-bullet-list-filled': 'clipboard_bullet_list_20_filled',
  'user-filled': 'person_24_filled',
  'users-filled': 'people_24_filled',
  'calendar-filled': 'calendar_24_filled',
};

let fluentCount = 0;
for (const [name, fluentName] of Object.entries(fluentIcons)) {
  const src = path.join(fluentDir, `${fluentName}.svg`);
  const dest = path.join(outDir, `${name}.svg`);
  if (fs.existsSync(src)) {
    let svg = fs.readFileSync(src, 'utf8');
    // Ensure currentColor so Tailwind text-* utilities control the colour.
    if (!/<svg[^>]*\bfill=/.test(svg)) {
      svg = svg.replace('<svg ', '<svg fill="currentColor" ');
    } else {
      svg = svg.replace(/(<svg[^>]*)\bfill="[^"]*"/, '$1fill="currentColor"');
    }
    svg = svg.replace(/<title>[^<]*<\/title>/, '');
    fs.writeFileSync(dest, svg);
    fluentCount++;
  } else {
    console.warn(`  ⚠ Fluent UI icon not found: ${fluentName}.svg`);
  }
}
console.log(`✓ Copied ${fluentCount} Fluent UI icons → _includes/icons/`);

// --- Simple Icons (brand/social icons) ---
// Files are at: node_modules/simple-icons/icons/{slug}.svg
const simpleDir = path.join(__dirname, '..', 'node_modules', 'simple-icons', 'icons');

// Map from output filename → simple-icons slug
// Note: linkedin was removed from simple-icons (C&D); handled separately below
const simpleIcons = {
  'github': 'github',
  'bluesky': 'bluesky',
  'kofi': 'kofi',
  'spotify': 'spotify',
  'rss': 'rss',
};

// Inline SVGs for icons no longer in simple-icons
const inlineSvgs = {
  'linkedin': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
};

let simpleCount = 0;
for (const [outName, slug] of Object.entries(simpleIcons)) {
  const src = path.join(simpleDir, `${slug}.svg`);
  const dest = path.join(outDir, `${outName}.svg`);
  if (fs.existsSync(src)) {
    let svg = fs.readFileSync(src, 'utf8');
    // Simple Icons have no fill on the root <svg>; inject fill="currentColor" so
    // CSS text-* / color utilities control the icon colour.
    if (!/<svg[^>]*\bfill=/.test(svg)) {
      svg = svg.replace('<svg ', '<svg fill="currentColor" ');
    } else {
      svg = svg.replace(/(<svg[^>]*)\bfill="[^"]*"/, '$1fill="currentColor"');
    }
    // Strip <title> so screen readers don't double-read when a text label is present.
    svg = svg.replace(/<title>[^<]*<\/title>/, '');
    fs.writeFileSync(dest, svg);
    simpleCount++;
  } else {
    console.warn(`  ⚠ Simple Icon not found: ${slug}.svg`);
  }
}
console.log(`✓ Copied ${simpleCount} Simple Icons → _includes/icons/`);

// Write inline SVG fallbacks
for (const [outName, svg] of Object.entries(inlineSvgs)) {
  const dest = path.join(outDir, `${outName}.svg`);
  fs.writeFileSync(dest, svg);
  console.log(`✓ Wrote inline fallback → _includes/icons/${outName}.svg`);
}
