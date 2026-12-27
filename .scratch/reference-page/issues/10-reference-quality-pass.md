# 10: Reference quality pass (offline, a11y, mobile)

**What to build:** Audit and fix the Reference the way v1 ticket 13 did for the tool.

**Blocked by:** 09

**Status:** ready-for-agent

- [ ] `/reference` and `/reference/build/*` load offline and make no external requests
- [ ] The Reference and its index are readable at narrow widths with no horizontal scroll, in light and dark
- [ ] Anchors, deep-link highlights, Steps rows and help links are fully keyboard-operable with visible focus
- [ ] An automated accessibility check passes on `/` and `/reference`
- [ ] Each section follows the template and the depth rule, and every value is a `<TestVector>`
