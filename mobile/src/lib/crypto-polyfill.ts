import * as ExpoCrypto from "expo-crypto";

type RuntimeCrypto = {
  randomUUID?: typeof ExpoCrypto.randomUUID;
  getRandomValues?: typeof ExpoCrypto.getRandomValues;
};

const runtime = globalThis as unknown as { crypto?: RuntimeCrypto };
runtime.crypto ??= {};
const crypto = runtime.crypto;

crypto.randomUUID ??= ExpoCrypto.randomUUID;
crypto.getRandomValues ??= ExpoCrypto.getRandomValues;
