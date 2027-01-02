---
name: stealthpuppy
description: A modern, technical, approachable design system for deep expertise sharing
colors:
  accent-indigo: "#818cf8"
  accent-indigo-dark: "#6366f1"
  accent-indigo-deepest: "#4f46e5"
  accent-blue: "#60a5fa"
  accent-purple: "#c084fc"
  accent-pink: "#f472b6"
  accent-red: "#f87171"
  accent-orange: "#fb923c"
  accent-amber: "#fbbf24"
  accent-green: "#4ade80"
  accent-gray: "#94a3b8"
  accent-accessible: "#fde047"
  surface-dark: "#0f172a"
  surface-dark-sidebar: "#030712"
  surface-dark-secondary: "#1e293b"
  surface-light: "#ffffff"
  surface-light-sidebar: "#f3f4f6"
  surface-light-secondary: "#f9fafb"
  text-dark: "#cbd5e1"
  text-dark-muted: "#94a3b8"
  text-light: "#111827"
  text-light-muted: "#6b7280"
  border-dark: "#334155"
  border-light: "#e5e7eb"
typography:
  sans:
    fontFamily: '"DM Sans Variable", "Segoe UI", system-ui, sans-serif'
    fontFeature: "normal"
  heading:
    fontFamily: '"Sora Variable", "Segoe UI", system-ui, sans-serif'
    fontFeature: "normal"
  mono:
    fontFamily: '"DM Mono", ui-monospace, "Cascadia Code", monospace'
    fontFeature: "normal"
  display:
    fontFamily: '"Sora Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "text-3xl sm:text-4xl lg:text-5xl"
    fontWeight: "700"
    lineHeight: "1.2"
    letterSpacing: "-0.025em"
  headline:
    fontFamily: '"Sora Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1.875rem"
    fontWeight: "700"
    lineHeight: "1.2"
    letterSpacing: "-0.025em"
  title:
    fontFamily: '"Sora Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1.5rem"
    fontWeight: "700"
    lineHeight: "1.3"
    letterSpacing: "normal"
  section:
    fontFamily: '"Sora Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1.25rem"
    fontWeight: "600"
    lineHeight: "1.35"
    letterSpacing: "normal"
  subsection:
    fontFamily: '"Sora Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1.125rem"
    fontWeight: "600"
    lineHeight: "1.4"
    letterSpacing: "normal"
  body:
    fontFamily: '"DM Sans Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "1rem"
    fontWeight: "400"
    lineHeight: "1.75"
    letterSpacing: "normal"
  label:
    fontFamily: '"DM Sans Variable", "Segoe UI", system-ui, sans-serif'
    fontSize: "0.875rem"
    fontWeight: "500"
    lineHeight: "1.4"
    letterSpacing: "0.025em"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  link:
    textColor: "{colors.accent-indigo-dark}"
    textDecoration: "none"
  link-hover:
    textColor: "{colors.accent-indigo-dark}"
  navigation-menu:
    backgroundColor: "{colors.surface-dark-sidebar}"
    rounded: "{rounded.lg}"
  navigation-link-hover:
    backgroundColor: "{colors.surface-dark-secondary}"
    rounded: "{rounded.md}"
  post-card:
    backgroundColor: "{colors.surface-dark-secondary}"
    rounded: "{rounded.lg}"
    textColor: "{colors.text-dark}"
    padding: "16px"
  post-card-hover:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
  button-primary:
    backgroundColor: "{colors.accent-indigo-deepest}"
    textColor: "{colors.surface-light}"
    padding: "10px 16px"
    rounded: "{rounded.md}"
  button-primary-hover:
    backgroundColor: "{colors.accent-indigo-dark}"
---

# Design System: stealthpuppy

<!-- impeccable:design-map -->
Name: stealthpuppy
Colors: accent-indigo #818cf8, accent-indigo-dark #6366f1, accent-indigo-deepest #4f46e5, accent-blue #60a5fa, accent-purple #c084fc, accent-pink #f472b6, accent-red #f87171, accent-orange #fb923c, accent-amber #fbbf24, accent-green #4ade80 (+14 more in the frontmatter)
Fonts: DM Sans Variable (sans, body, label); Sora Variable (heading, display, headline, title, section, subsection); DM Mono (mono)
Type sizes: display text-3xl sm:text-4xl lg:text-5xl, headline 1.875rem, title 1.5rem, section 1.25rem, subsection 1.125rem, body 1rem, label 0.875rem
Spacing: xs 4px, sm 8px, md 16px, lg 24px, xl 32px
Radius: sm 4px, md 6px, lg 8px
North Star: "The Deep Technical Expert"
Rules:
- The Accent Rarity Rule. The primary accent (whichever theme is active) is applied sparingly—typically to links, focus rings, and button backgrounds—never covering more than 8–10% of a screen.
- The Layered Depth Rule. Contrast is primarily achieved through tonal shifts (slate-900 → slate-800 → slate-700).
- (+4 more)
Elevation:
- Disabled: opacity-50
- (+3 more)
Don't:
- Don't use more than two accent colors on a single screen (one primary, one for contrast or error states).
- Don't apply rounding beyond 8px; keep the interface technically refined.
- Don't rely on shadows alone to distinguish surfaces.
- Don't reintroduce a fixed sidebar offset; the topbar and main content share a centered 80rem shell.
- Don't ignore the accessible yellow override; it's not optional—test it.
- Don't set line-height below 1.2 for headings or 1.6 for body text; readability suffers.
- Don't use the brand colors (accent tones) for error/warning/success without explicit context; use semantic colors (red, yellow, green) if a status system is added.
- Don't nest rounded corners beyond one level (e.g., rounded card with rounded inner buttons is fine; rounded card with rounded button with rounded inner badge is noise).
- Don't use light font weights (< 400) for body text; readability suffers at screen sizes.
- Don't split primary destinations between desktop and mobile menus; preserve the same links across both layouts.
- Don't use color alone to communicate state; always pair with an icon, badge, or label.
- Don't remove the focus ring; it's a11y-critical and styled with the accent color for visual integration.
Components (12): Links, Buttons, Post Cards, Navigation, Modals & Panels, Form Inputs, Metadata & Labels, Centered Site Navigation, Topbar Brand Link, Desktop Primary Navigation, Expandable Navigation Menu, Expandable Menu Destination
Full: .impeccable/design-full.md (read a section when you need its detail)
