# 04: Address Card (hand-written bech32m and Taproot tweak)

**What to build:** Card 5 shows the `bc1p...` Address and the Output Key for address index `0/0`, built with hand-written bech32m and Taproot tweak code per `ADR-0001`.

**Blocked by:** 03

**Status:** ready-for-agent

- [ ] Card 5 shows the Address and the Output Key (x-only hex), with copy actions
- [ ] `Steps` show the internal key and the tweak
- [ ] bech32m and the tweak are hand-written (no library) and live in the shared crypto code
- [ ] BIP-350 and BIP-341 vectors pass
- [ ] The `abandon ... about` mnemonic end to end produces `bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr`
