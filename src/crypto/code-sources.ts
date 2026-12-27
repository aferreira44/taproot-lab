import accountModuleSource from "@/crypto/account.ts?raw";
import base58ModuleSource from "../../crypto/base58check.ts?raw";
import bip32ModuleSource from "../../crypto/bip32.ts?raw";
import seedModuleSource from "../../crypto/seed.ts?raw";
import taprootAddressModuleSource from "../../crypto/taproot-address.ts?raw";
import bech32mModuleSource from "../../crypto/bech32m.ts?raw";
import bitsModuleSource from "../../crypto/bits.ts?raw";
import bip39ModuleSource from "../../crypto/bip39.ts?raw";
import bytesModuleSource from "../../crypto/bytes.ts?raw";
import descriptorChecksumModuleSource from "../../crypto/descriptor-checksum.ts?raw";
import entropyTraceModuleSource from "../../crypto/entropy-trace.ts?raw";
import taprootTweakModuleSource from "../../crypto/taproot-tweak.ts?raw";
import descriptorModuleSource from "../../crypto/descriptor.ts?raw";

import { collapseComposingSource } from "@/lib/collapse-composing-source";

export const entropyCodeSource = [
  "// bytes.ts",
  bytesModuleSource,
  "// bits.ts",
  bitsModuleSource,
  "// entropy-trace.ts",
  collapseComposingSource(entropyTraceModuleSource),
].join("\n\n");

export const mnemonicCodeSource = [
  "// bits.ts",
  bitsModuleSource,
  "// bytes.ts",
  bytesModuleSource,
  "// bip39.ts",
  collapseComposingSource(bip39ModuleSource),
].join("\n\n");

export const seedCodeSource = collapseComposingSource(seedModuleSource);
export const accountCodeSource = [
  "// base58check.ts",
  base58ModuleSource,
  "// bip32.ts",
  collapseComposingSource(bip32ModuleSource),
  "// account.ts (pipeline wrapper)",
  accountModuleSource,
].join("\n\n");
export const descriptorChecksumCodeSource = [
  "// descriptor-checksum.ts",
  collapseComposingSource(descriptorChecksumModuleSource),
  "// descriptor.ts",
  collapseComposingSource(descriptorModuleSource),
].join("\n\n");
export const taprootAddressCodeSource = [
  "// bech32m.ts",
  collapseComposingSource(bech32mModuleSource),
  "// taproot-tweak.ts",
  taprootTweakModuleSource,
  "// taproot-address.ts",
  collapseComposingSource(taprootAddressModuleSource),
].join("\n\n");
