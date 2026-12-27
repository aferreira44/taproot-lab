# 09: Retire the concept Guides

**What to build:** Remove `/guide/taproot` and `/guide/descriptors` and everything that only served them. No redirects (spec, decision 2).

**Blocked by:** 01, 02, 03, 04, 05, 06, 07, 08

**Status:** ready-for-agent

- [ ] `guides/taproot.mdx`, `guides/descriptors.mdx`, `GuideTaprootPage`, `GuideDescriptorsPage`, the demo guide and their routes and tests are removed; no `whyHref` points to `/guide/*`
- [ ] The concept content that explains a step (Schnorr and parity, key-path vs script-path and MAST, bare xpub, syntax, variants, watch-only) is confirmed present in the Address and Descriptor sections
- [ ] PWA precache, `vercel.json` rewrites and e2e tests contain no `/guide/*` route, and a direct load of an old `/guide/*` URL falls back like any unknown path
- [ ] The mockups `references/guide_taproot` and `references/guide_descriptors` are marked as the visual base of the Reference
- [ ] `.scratch/taproot-lab/spec.md` gets a one-line pointer to this spec for the parts it supersedes (the file is otherwise untouched)
