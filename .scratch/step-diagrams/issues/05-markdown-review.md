# 05: Review the Reference and Build page Markdown

**What to build:** Review the Reference MDX and the four Build pages for wording, terms and consistency with the new diagrams and the lab.

**Blocked by:** 04

**Status:** resolved

- [x] Typos and grammar are fixed (including "a ordered list")
- [x] Terms follow `GLOSSARY.md` (Card, Pipeline, Entropy, Mnemonic, Seed, Account Key, Output Key, Address, Descriptor) and avoid the listed *Avoid* terms
- [x] Wording matches the Steps row titles in the lab
- [x] Each Transformation list agrees with its diagram
- [x] Every section keeps the template (What it is, Goes in, Transformation, Comes out, optional Try it); anchors and test vectors are unchanged
- [x] Reference tests and the E2E help-link tests pass

## Answer

Reviewed `reference/reference.mdx` and all four Build pages: fixed grammar (`an ordered list`), aligned glossary terms (Account Key, Output Key, Passphrase, Pipeline), matched Transformation numbered lists to section diagrams and Steps row titles, and polished Build page Card naming. Removed duplicate document `id` on `FlowDiagram` figures so subsection anchors stay unique for help-link deep links.