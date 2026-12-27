/** Official BIP-32 test vectors (subset used in CI). */
export const BIP32_OFFICIAL_VECTORS = [
  {
    set: 1,
    seedHex: "000102030405060708090a0b0c0d0e0f",
    path: "m",
    xprv: "xprv9s21ZrQH143K3QTDL4LXw2F7HEK3wJUD2nW2nRk4stbPy6cq3jPPqjiChkVvvNKmPGJxWUtg6LnF5kejMRNNU3TGtRBeJgk33yuGBxrMPHi",
    xpub: "xpub661MyMwAqRbcFtXgS5sYJABqqG9YLmC4Q1Rdap9gSE8NqtwybGhePY2gZ29ESFjqJoCu1Rupje8YtGqsefD265TMg7usUDFdp6W1EGMcet8",
  },
  {
    set: 1,
    seedHex: "000102030405060708090a0b0c0d0e0f",
    path: "m/0'",
    xprv: "xprv9uHRZZhk6KAJC1avXpDAp4MDc3sQKNxDiPvvkX8Br5ngLNv1TxvUxt4cV1rGL5hj6KCesnDYUhd7oWgT11eZG7XnxHrnYeSvkzY7d2bhkJ7",
    xpub: "xpub68Gmy5EdvgibQVfPdqkBBCHxA5htiqg55crXYuXoQRKfDBFA1WEjWgP6LHhwBZeNK1VTsfTFUHCdrfp1bgwQ9xv5ski8PX9rL2dZXvgGDnw",
  },
  {
    set: 1,
    seedHex: "000102030405060708090a0b0c0d0e0f",
    path: "m/0'/1",
    xprv: "xprv9wTYmMFdV23N2TdNG573QoEsfRrWKQgWeibmLntzniatZvR9BmLnvSxqu53Kw1UmYPxLgboyZQaXwTCg8MSY3H2EU4pWcQDnRnrVA1xe8fs",
    xpub: "xpub6ASuArnXKPbfEwhqN6e3mwBcDTgzisQN1wXN9BJcM47sSikHjJf3UFHKkNAWbWMiGj7Wf5uMash7SyYq527Hqck2AxYysAA7xmALppuCkwQ",
  },
  {
    set: 1,
    seedHex: "000102030405060708090a0b0c0d0e0f",
    path: "m/0'/1/2'",
    xprv: "xprv9z4pot5VBttmtdRTWfWQmoH1taj2axGVzFqSb8C9xaxKymcFzXBDptWmT7FwuEzG3ryjH4ktypQSAewRiNMjANTtpgP4mLTj34bhnZX7UiM",
    xpub: "xpub6D4BDPcP2GT577Vvch3R8wDkScZWzQzMMUm3PWbmWvVJrZwQY4VUNgqFJPMM3No2dFDFGTsxxpG5uJh7n7epu4trkrX7x7DogT5Uv6fcLW5",
  },
  {
    set: 2,
    seedHex:
      "fffcf9f6f3f0edeae7e4e1dedbc3d4a5bab4f5f6c6eb4fd892cde38b9d7fa63cbb",
    path: "m",
    xprv: "xprv9s21ZrQH143K47U5QnYR5Av29iZE5AxAEp4kBgFY8XB2dkVnsPZ6NJAzBnXeEBK8GDoLe2GUcJPmqM459z9rLuxmrxrWnzEMg7QCrxkDrrP",
    xpub: "xpub661MyMwAqRbcGbYYWp5RSJrkhkPiUdg1c2zLz4f9gri1WYpwQvsLv6VU33fTjfTp5vZrVKesYVEQwmqRamnAxaMioowK3snijbk4RqxwXZC",
  },
  {
    set: 2,
    seedHex:
      "fffcf9f6f3f0edeae7e4e1dedbc3d4a5bab4f5f6c6eb4fd892cde38b9d7fa63cbb",
    path: "m/0",
    xprv: "xprv9uCm5kYsBm6QX6Jp6SqGKycB9FtYpAJiafq2bnDqrVk1vCdNZvze5F5YHEpxdJCEELfqUey6nYH2k1KtiViEpMR1n9vgQVtEmV1otZeZoRG",
    xpub: "xpub68C7VG5m28ehjaPHCUNGh7YuhHj3Dd2ZwtkdQAdTQqGznzxX7UJtd3Q28Z5523vfQrsHnT9FEa72Pi3EtyTUpww5dHkaM82WjdjbZAMecic",
  },
  {
    set: 2,
    seedHex:
      "fffcf9f6f3f0edeae7e4e1dedbc3d4a5bab4f5f6c6eb4fd892cde38b9d7fa63cbb",
    path: "m/0/2147483647'",
    xprv: "xprv9wvcCqrcKmhVdckrdqHhTNU9zvdST2FCjJQxAiCDAFZ5V8eDChWjcM8qPrebFMVBxrNDFUJxM2Jkh3bHjnCaETeLdT39aQS7YHw4RYBfv1X",
    xpub: "xpub6AuxcMPWA9Fnr6qKjrphpWQtYxTvrUy46XLYy6bpib64MvyMkEpzA9TKFAbmAD6wiSTUNPcAReafX7WDJ7QhWzdksJPHgJcXSWCMDtNiYDo",
  },
  {
    set: 3,
    seedHex:
      "4b381540583be3cdd62296466cda84294fe4fdfad5d3adab73ef9680e63c246623e",
    path: "m",
    xprv: "xprv9s21ZrQH143K4N2husEd5BdwpSXViUwDLPFkx9sCcH9k3UH2BW4J7K2nppFUEnJJXA95X8MvRFERmmUgxJyHrRUve1jm3hab2ZQHwabno69",
    xpub: "xpub661MyMwAqRbcGr7B1tmdSKagNUMz7wf4hcBMkYGpAcgivGcAj3NYf7MGg754cb4u91kMSPich7ShjimPQUXai21syp2uub6vRtZp9cpE8r9",
  },
  {
    set: 4,
    seedHex:
      "3c6cb18d4a823891e484f5ea210257d80502cdaa0fd8b8c4bf57449e0a6e4c91857b70829343bd8db0ba3066e12dcbeacafb33fe2e4fff57e28",
    path: "m",
    xprv: "xprv9s21ZrQH143K2TUy8Hm9xp833mNWtjqSpCotfi1sXxjG1aonrDk1GCUFFRYgKRiX5h4dMTN2WpiEdbggDsPJxcwMVd57xdivt9BqHDHooQC",
    xpub: "xpub661MyMwAqRbcEwZSEKJAKx4mboD1JCZJBRjVU6RV6JGEtP8wPm4Foznj6jaBZoeYoCZtHjnmcxQfr86HUBqePfFJei9QPF8HspjH6cu4JUQ",
  },
] as const;
