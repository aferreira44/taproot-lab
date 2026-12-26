# Taproot & Descriptors Lab

A client-only interactive lab that teaches beginners how entropy becomes a Bitcoin Taproot address and an Output Descriptor, one visible step at a time.

## Language

**Pipeline**:
The fixed chain of six Cards, from Entropy to Descriptor, where each Card's value is derived from the previous one.
_Avoid_: Flow, wizard, stepper

**Card**:
One stage of the Pipeline, showing at most two primary values and able to expand into the detailed steps that produce them.
_Avoid_: Step, panel, block

**Controls**:
The inputs above the Pipeline: entropy source, entropy length, bit flip, and passphrase.
_Avoid_: Settings, options

**Avalanche**:
The visible effect where a one-bit change in Entropy or Passphrase alters every downstream Card, which is highlighted.
_Avoid_: Diff, ripple

**Entropy**:
The random bits (128 or 256) from which everything else is derived. It can come from random generation, hex input, or physical methods such as dice rolls.
_Avoid_: Randomness, secret

**Mnemonic**:
The BIP-39 word list that encodes the Entropy plus a checksum.
_Avoid_: Seed phrase, recovery phrase

**Passphrase**:
An optional string mixed into the Seed derivation. A different Passphrase yields a completely different wallet.
_Avoid_: 25th word, password

**Seed**:
The 512-bit value produced from the Mnemonic and Passphrase by BIP-39 key stretching.
_Avoid_: Master key

**Account Key**:
The extended key pair (xprv/xpub) at the fixed path `m/86'/0'/0'`.
_Avoid_: Wallet key, master xpub

**Output Key**:
The tweaked x-only public key that appears on-chain for a Taproot output; the `bc1p...` Address encodes it.
_Avoid_: Taproot key, tweaked pubkey

**Address**:
The bech32m (`bc1p...`) encoding of an Output Key.
_Avoid_: Wallet address

**Descriptor**:
The `tr(...)` Output Descriptor, with key origin and checksum, that describes how to derive the Addresses of the Account Key.
_Avoid_: Wallet descriptor, script

**Key-path**:
Spending a Taproot output with a single signature from the Output Key. The only spend mode the lab builds.
_Avoid_: Simple spend

**Script-path**:
Spending a Taproot output by revealing a script from its script tree. Explained in the guide only; the lab never builds one.
_Avoid_: Advanced spend

**Steps**:
The expanded view of a Card listing the intermediate values that lead to its primary values.
_Avoid_: Details, breakdown

**Build page**:
A Guide page under `/guide/build/*` that walks through one hand-written primitive and runs the same code the Pipeline uses.
_Avoid_: Tutorial, demo

**Guide**:
A dedicated route that holds the deep explanation of a concept, linked from a Card through its `Why` link.
_Avoid_: Docs, tutorial, help
