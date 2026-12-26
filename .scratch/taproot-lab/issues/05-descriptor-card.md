# 05: Descriptor Card (hand-written descriptor checksum)

**What to build:** Card 6 shows the Descriptor `tr([fp/86h/0h/0h]xpub.../0/*)#checksum` and the checksum alone, using a hand-written BIP-380 checksum per `ADR-0001`.

**Blocked by:** 03 (can run in parallel with 04)

**Status:** ready-for-agent

- [ ] Card 6 shows the full Descriptor with checksum and the checksum alone, with copy actions
- [ ] The format uses `h` for hardened steps and the receive chain only (`/0/*`)
- [ ] `Steps` show the key origin parts
- [ ] The checksum is hand-written and lives in the shared crypto code
- [ ] BIP-380 checksum vectors pass
