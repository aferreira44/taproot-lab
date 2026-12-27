# 04: Diagrams in the Reference sections

**What to build:** Each Reference section opens its Transformation with a diagram built from the worked example (`abandon … about`), plus small diagrams for the checksum bits, the Taproot tweak and the bech32m encoding. Values come from the vectors in `crypto/`, not typed in the MDX; if a vector is missing it is added to `crypto/` first.

**Blocked by:** 01

**Status:** done

- [x] Entropy, Mnemonic, Seed, Account Key, Address and Descriptor each show a diagram that matches their numbered Transformation list
- [x] The checksum, tweak (`Q = P + t·G`) and bech32m subsections each show a small diagram
- [x] Diagram values equal the section's `<TestVector>` values
- [x] Existing anchors and help links keep working; the Reference import-boundary lint test passes
- [x] E2E test checks the worked-example values appear in each section's diagram