# 08: Avalanche highlighting

**What to build:** Changing Entropy (including a bit flip or regenerating Random) or the Passphrase visibly shows what changed in every affected Card. This satisfies invariant 2.

**Blocked by:** 04, 05, 07

**Status:** ready-for-agent

- [ ] Every change diffs each Card's primary values against their previous values
- [ ] Character-level diff for hex, base58 and bech32m values; word-level diff for the Mnemonic (all words marked changed when the word count changes)
- [ ] Changed parts highlight and fade after about 2 seconds
- [ ] A Passphrase change skips Cards 1 and 2, and the UI shows that
- [ ] The change is announced through an `aria-live` region
- [ ] The fade is disabled under `prefers-reduced-motion`
- [ ] A Playwright test covers a one-bit flip and a Passphrase change
