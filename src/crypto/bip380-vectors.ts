/** BIP-380 descriptor checksum test data (Bitcoin Core / BIP reference). */

/** Script expressions without `#checksum` and their expected 8-character checksum. */
export const BIP380_CHECKSUM_VECTORS = [
  { script: "raw(deadbeef)", checksum: "89f8spxm" },
  {
    script:
      "tr([73c5da0a/86h/0h/0h]xpub6BgBgsespWvERF3LHQu6CnqdvfEvtMcQjYrcRzx53QJjSxarj2afYWcLteoGVky7D3UKDP9QyrLprQ3VCECoY49yfdDEHGCtMMj92pReUsQ/0/*)",
    checksum: "se42yddx",
  },
] as const;

/** Full descriptors that must pass `descriptorChecksumValid`. */
export const BIP380_VALID_DESCRIPTORS = BIP380_CHECKSUM_VECTORS.map(
  ({ script, checksum }) => `${script}#${checksum}` as const,
);

/** Malformed descriptor strings that must fail checksum validation. */
export const BIP380_INVALID_DESCRIPTORS = [
  "raw(deadbeef)",
  "raw(deadbeef)#",
  "raw(deadbeef)#89f8spxmx",
  "raw(deadbeef)#89f8spx",
  "raw(deedbeef)#89f8spxm",
  "raw(deadbeef)##9f8spxm",
] as const;
