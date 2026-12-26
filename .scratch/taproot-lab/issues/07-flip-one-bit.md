# 07: Flip 1 bit

**What to build:** The user can flip a single bit of the Entropy, either randomly or by clicking a bit in a grid, and the whole Pipeline updates.

**Blocked by:** 06

**Status:** ready-for-agent

- [ ] A flip button flips a random bit of the final Entropy bytes
- [ ] A bit grid lets the user pick which bit to flip
- [ ] After a flip the source switches to Hex, showing the flipped value, so the input always matches what produced the Pipeline
- [ ] The UI reports which bit changed (for example "bit 37 flipped")
- [ ] Vitest covers the flip logic, including from Dice and Random sources
