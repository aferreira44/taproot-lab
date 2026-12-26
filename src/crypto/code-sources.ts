import accountModuleSource from "@/crypto/account.ts?raw";
import descriptorChecksumModuleSource from "@/crypto/descriptor-checksum.ts?raw";
import entropyModuleSource from "@/crypto/entropy.ts?raw";
import mnemonicModuleSource from "@/crypto/mnemonic.ts?raw";
import seedModuleSource from "@/crypto/seed.ts?raw";
import taprootAddressModuleSource from "@/crypto/taproot-address.ts?raw";

export const entropyCodeSource = entropyModuleSource;
export const mnemonicCodeSource = mnemonicModuleSource;
export const seedCodeSource = seedModuleSource;
export const accountCodeSource = accountModuleSource;
export const taprootAddressCodeSource = taprootAddressModuleSource;
export const descriptorChecksumCodeSource = descriptorChecksumModuleSource;
