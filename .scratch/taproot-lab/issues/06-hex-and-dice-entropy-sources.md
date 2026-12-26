# 06: Hex and Dice Entropy sources

**What to build:** The Controls offer Random, Hex and Dice as Entropy sources, with the validation and empty states from the spec.

**Blocked by:** 02 (can run in parallel with 03–05)

**Status:** ready-for-agent

- [ ] Hex mode: the length control is disabled and follows the input (32 hex chars = 128 bits, 64 = 256 bits); whitespace and a `0x` prefix are stripped; any other length shows an inline error and the Pipeline stays empty
- [ ] Dice mode: only digits `1–6` accepted, with a live roll count and a progress indicator toward the minimum (50 rolls for 128 bits, 99 for 256)
- [ ] Dice Entropy is `SHA-256(rolls)`: the full hash for 256 bits, the first 16 bytes for 128 bits
- [ ] Below the minimum rolls the Pipeline shows an empty state
- [ ] Changing the length keeps the rolls and re-truncates
- [ ] Vitest covers the Hex parsing and Dice logic
