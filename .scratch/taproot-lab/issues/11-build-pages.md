# 11: Build pages (bech32m, taproot-tweak, descriptor-checksum)

**What to build:** One Build page per hand-written primitive at `/guide/build/bech32m`, `/guide/build/taproot-tweak` and `/guide/build/descriptor-checksum`. Each walks through the primitive and runs the same production code the Pipeline uses, per `ADR-0001`.

**Blocked by:** 04, 05, 09

**Status:** ready-for-agent

- [ ] Each page explains its primitive step by step and runs the real code live via `<RunnableCode>`
- [ ] Each page shows its official test vectors via `<TestVector>` and they pass
- [ ] The pages import only from `guide-kit` and the shared crypto code
- [ ] The relevant Cards' `Steps` and `Code` tabs link to the matching Build page
- [ ] `/guide/build/bip32` is out of scope (v2)
