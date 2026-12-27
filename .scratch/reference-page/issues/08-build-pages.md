# 08: Build pages under `/reference/build/*` (and `bip32`)

**What to build:** Move the three existing Build pages to `/reference/build/*`, add `/reference/build/bip32`, and have them show the same `trace` the Steps tab uses.

**Blocked by:** 04, 05, 06

**Status:** ready-for-agent

- [ ] `bech32m`, `taproot-tweak` and `descriptor-checksum` live at `/reference/build/*`, with their content, `<RunnableCode>` and `<TestVector>` intact
- [ ] `bip32` walks through the master key, hardened and public child derivation, the fingerprint and the serialization, runs the real code live and shows its official vectors
- [ ] Each page shows the trace of the run
- [ ] The pages import only from `reference-kit` and the shared `crypto/`
- [ ] The Cards' Steps and Code tabs and the Reference sections link to the matching Build page (replacing `BuildGuideLinks` targets)
