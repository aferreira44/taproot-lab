# 13: Responsive and accessibility pass

**What to build:** An audit-and-fix pass so the tool is comfortable on mobile and fully usable by keyboard. Earlier tickets build the basics; this closes gaps.

**Blocked by:** 08

**Status:** ready-for-agent

- [ ] Mobile-first single-column Pipeline works at narrow widths with no horizontal scroll
- [ ] Light and dark themes follow the system, with no toggle
- [ ] Controls, expand/collapse and copy are fully keyboard-operable, with visible focus
- [ ] Zero-noise UI holds on `/`: no long paragraphs, glossaries or marketing banners (invariant 3)
- [ ] An automated accessibility check (for example axe via Playwright) passes on `/`
