import accountModuleSource from "@/crypto/account.ts?raw";
import entropyModuleSource from "@/crypto/entropy.ts?raw";
import mnemonicModuleSource from "@/crypto/mnemonic.ts?raw";
import seedModuleSource from "@/crypto/seed.ts?raw";
import taprootAddressModuleSource from "@/crypto/taproot-address.ts?raw";
import bech32mModuleSource from "../../crypto/bech32m.ts?raw";
import descriptorChecksumModuleSource from "../../crypto/descriptor-checksum.ts?raw";
import taprootTweakModuleSource from "../../crypto/taproot-tweak.ts?raw";
import descriptorBip86ModuleSource from "@/crypto/descriptor-bip86.ts?raw";

export const entropyCodeSource = entropyModuleSource;
export const mnemonicCodeSource = mnemonicModuleSource;
export const seedCodeSource = seedModuleSource;
export const accountCodeSource = accountModuleSource;
export const descriptorChecksumCodeSource = [
  "// descriptor-checksum.ts",
  descriptorChecksumModuleSource,
  "// descriptor-bip86.ts (pipeline wrapper)",
  descriptorBip86ModuleSource,
].join("\n\n");
export const taprootAddressCodeSource = [
  "// bech32m.ts",
  bech32mModuleSource,
  "// taproot-tweak.ts",
  taprootTweakModuleSource,
  "// taproot-address.ts (pipeline wrapper)",
  taprootAddressModuleSource,
].join("\n\n");