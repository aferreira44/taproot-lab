# 03: Passphrase, Seed and Account Key Cards

**What to build:** The user can type a Passphrase, and Cards 3 (Seed) and 4 (Account Key) derive from the Mnemonic. Derivation path indices are shown read-only.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] A Passphrase control feeds Card 3; Card 3 shows the 128-hex-char Seed and a passphrase flag
- [ ] Card 4 shows the account xpub at `m/86'/0'/0'` and the master fingerprint
- [ ] The xprv appears in `Steps` only, hidden behind a reveal toggle
- [ ] `Steps` show the PBKDF2 inputs and the derivation path
- [ ] BIP-39 (with passphrase) and BIP-32/BIP-86 vectors pass
