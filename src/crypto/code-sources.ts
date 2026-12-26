import accountModuleSource from "@/crypto/account.ts?raw";
import entropyModuleSource from "@/crypto/entropy.ts?raw";
import mnemonicModuleSource from "@/crypto/mnemonic.ts?raw";
import seedModuleSource from "@/crypto/seed.ts?raw";
import taprootAddressModuleSource from "@/crypto/taproot-address.ts?raw";
import bech32mModuleSource from "../../crypto/bech32m.ts?raw";
import descriptorChecksumModuleSource from "../../crypto/descriptor-checksum.ts?raw";
import taprootTweakModuleSource from "../../crypto/taproot-tweak.ts?raw";

export const entropyCodeSource = entropyModuleSource;
export const mnemonicCodeSource = mnemonicModuleSource;
export const seedCodeSource = seedModuleSource;
export const accountCodeSource = accountModuleSource;
export const descriptorChecksumCodeSource = descriptorChecksumModuleSource;
export const taprootAddressCodeSource = [
  "// bech32m.ts",
  bech32mModuleSource,
  "// taproot-tweak.ts",
  taprootTweakModuleSource,
  "// taproot-address.ts (pipeline wrapper)",
  taprootAddressModuleSource,
].join("\n\n");