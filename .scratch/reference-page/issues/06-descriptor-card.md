# 06: Descriptor Card steps

**What to build:** Card 6 shows how the descriptor is assembled from the Account Key's xpub and fingerprint. Ships `#descriptor`. After this ticket the app no longer uses `@scure` at runtime except for the wordlist.

**Blocked by:** 04 (can run in parallel with 05)

**Status:** resolved

- [x] The descriptor builder and checksum return `{ result, trace }`; Steps match the spec table for Card 6 and start from the Account Key's xpub and fingerprint
- [x] The Card's `Why` links to `/reference#descriptor`
- [x] `/reference#descriptor` has `#descriptor-key-origin`, `#descriptor-script` (`tr(...)`, `/0/*`, why a bare xpub is not enough), `#descriptor-checksum` and `#descriptor-watch-only`, plus a note on the `'` and `<0;1>` variants; every value uses `<TestVector>` and it links to the `descriptor-checksum` Build page
- [x] BIP-380 checksum vectors pass
- [x] `@scure/bip39` and `@scure/bip32` move to `devDependencies` (test oracle); a build test confirms the production bundle imports only the wordlist from `@scure`
