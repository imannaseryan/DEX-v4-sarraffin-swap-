// TON jetton deployment — the exact minter + wallet code pair running
// the live KRNT jetton (master EQCxjVmStoNp6wNIjMFkUDcR29ujLkRvRrTKmsI-
// f5G8r_M-), read from chain 2026-12-17. The earlier assets-sdk pair had
// different code hashes and a different deploy flow; this pair is the
// canonical one the ecosystem already trusts. Cell hashes:
//   minter code hash 6bf8f48ca97d3fd9c8e553344efe7af030c322459e2ee2197a052162f1961bfb
//   wallet code hash 7bfa53bce90ce26cd368ec2989eba2bd15d286104742f0e04659f485a03012ba
//
// Flow (proven in @ton/sandbox against these exact code cells, and the
// same shape as the KRNT master's own deploy transaction): one message
// to the computed minter address carrying the StateInit (code + data:
// totalSupply 0, admin = deployer, TEP-64 content ref, 2 trailing zero
// bits — the wallet code is embedded in the minter code, not in data)
// and a deploy body (op 0x642b7d07: admin, internal-transfer ref with
// the initial supply, forward TON amount) that deploys and mints the
// initial supply to the admin's jetton wallet in one step. The minter
// address is a deterministic function of the StateInit, so it is known
// before sending. Note: this minter does not accept the legacy op-21
// mint body (exit 65535); the deploy op is its mint path.

export const JETTON_MINTER_CODE_BOC = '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';
export const JETTON_WALLET_CODE_BOC = 'te6cckECCgEAArgAART/APSkE/S88sgLAQIBYgIJA8TQ+JGONNMfMdcsILxqKMyW0z8x+gAwjhHXLCPe7L70kvI/4dM/MfoAMOLtRND6AAKgyAH6As7J7VTg1ywgvGoozOMC1ywgfFP1LOMC1ywiyvg95OMC1ywmm5CsZDHchA/y8AMGCALm7UTQAdM/+gD6UPpQ+gAG+gAg+kj6SDD4kiHHBZEwjjr4kvgqKMjPhCD6UhP6Usl4KVQSQsjPg8sEz4WgzMz5FoT3sBOAC1AE1yTIz4oAQM4Sy/fPUMcF8uBK4lEmoMgB+gLOye1UIZNbNFvjDSFukVvjDgQFAFLIz5HNi0JyJs8LP1AF+gIT+lQVzsnIz4UIE/pSAfoCcc8LaszJgBH7AABo+CdvEPiXofgvoHOBBAKCEAlmAYBw+De2CXL7AsjPhQgS+lKCENUydtvPC47LP8mBAIL7AAH+0z/6APpI+lD0AfoAIPQEAW6RMJHR4iP6RDDy0U34l/iTcPg6I3Jx4wT4OSBugRi3IuMEIW6BHRNYA+MEUCOoJaBzgQMscPg8oAFw+DagAXD4NqBzgQQCghAJZgGAcPg3oLzysO1E0PoAIPpI+kgw+JIixwXy4ElTOL7yr1E4oQcAwMgB+gISzsntVPgqJsjPhCD6UhP6Usl4yM+QXjUUZhrLP1AI+gL6VBT6VFj6As7JyM+JiAFUdCXIz4PLBM+FoMzM+RaE97AEgAsn1yQ2Fc4Sy/eBFQ3PC3nMzMzJgFD7AADg+Jf4OSBugRCeWOMEcYEC8nD4OAFw+DaggQ/ncPg2oLzysO1E0PoAIPpI+kgw+JIixwXy4EkE0z/6APpQMFNRvvKvUVGhyAH6AhTOye1UyM+R73Zfess/WPoC+lL6VMnIz4WIEvpScc8LbszJgFD7AAAdoPYF2omh9AH0kfSQYfBV3qkGJg==';
export const JETTON_MINTER_CODE_HASH = '6bf8f48ca97d3fd9c8e553344efe7af030c322459e2ee2197a052162f1961bfb';
export const JETTON_WALLET_CODE_HASH = '7bfa53bce90ce26cd368ec2989eba2bd15d286104742f0e04659f485a03012ba';

import {
  Address,
  beginCell,
  Cell,
  contractAddress,
  Dictionary,
  storeStateInit,
  toNano,
  type StateInit,
} from '@ton/core';

const JETTON_DEPLOY_OPCODE = 0x642b7d07;
const JETTON_INTERNAL_TRANSFER_OPCODE = 0x178d4519;

/** TON attached to the deploy message (covers minter storage + wallet deploy + gas; excess returns to admin). */
export const JETTON_DEPLOY_VALUE = toNano('0.25');
/** TON forwarded from the minter to the admin's jetton wallet inside the mint. */
const WALLET_FORWARD_VALUE = toNano('0.05');

export interface JettonParams {
  name: string;
  symbol: string;
  decimals: number;
  /** Initial supply in base units. */
  initialSupply: bigint;
  description?: string;
  image?: string;
  /** Deployer / jetton admin address (raw or friendly form). */
  admin: string;
}

function sha256BigInt(key: string): bigint {
  // SHA-256 of the key name, as a 256-bit dictionary key (TEP-64).
  // Implemented with a tiny synchronous SHA-256 to avoid an async
  // WebCrypto dependency in the render path.
  return BigInt('0x' + sha256Hex(new TextEncoder().encode(key)));
}

// --- Minimal synchronous SHA-256 (public-domain style implementation) ---
function sha256Hex(bytes: Uint8Array): string {
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const bitLen = bytes.length * 8;
  const withPad = new Uint8Array((((bytes.length + 9 + 63) >> 6) << 6));
  withPad.set(bytes);
  withPad[bytes.length] = 0x80;
  const dv = new DataView(withPad.buffer);
  dv.setUint32(withPad.length - 4, bitLen >>> 0);
  dv.setUint32(withPad.length - 8, Math.floor(bitLen / 0x100000000));
  const w = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));
  for (let off = 0; off < withPad.length; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return H.map((x) => x.toString(16).padStart(8, '0')).join('');
}

/** TEP-64 on-chain metadata cell: 0x00 + sha256-keyed dictionary of snake-encoded strings. */
export function buildJettonContent(params: {
  name: string;
  symbol: string;
  decimals: number;
  description?: string;
  image?: string;
}): Cell {
  const dict = Dictionary.empty(Dictionary.Keys.BigUint(256), {
    serialize: (src: string, builder) => {
      builder.storeRef(beginCell().storeUint(0x00, 8).storeStringTail(src).endCell());
    },
    parse: (src) => {
      const s = src.loadRef().beginParse();
      s.loadUint(8);
      return s.loadStringTail();
    },
  });
  dict.set(sha256BigInt('name'), params.name);
  dict.set(sha256BigInt('symbol'), params.symbol);
  dict.set(sha256BigInt('decimals'), String(params.decimals));
  if (params.description?.trim()) dict.set(sha256BigInt('description'), params.description.trim());
  if (params.image?.trim()) dict.set(sha256BigInt('image'), params.image.trim());
  return beginCell().storeUint(0x00, 8).storeDict(dict).endCell();
}

export interface JettonDeploy {
  /** Deterministic jetton master (minter) address. */
  masterAddress: Address;
  stateInit: StateInit;
  /** Base64 BOC of the StateInit, for TonConnect. */
  stateInitBoc: string;
  /** Base64 BOC of the mint message body, for TonConnect. */
  payloadBoc: string;
  /** Nanotons to attach, as a decimal string for TonConnect. */
  amount: string;
}

export function buildJettonDeploy(params: JettonParams): JettonDeploy {
  const admin = Address.parse(params.admin);
  const content = buildJettonContent(params);
  const minterCode = Cell.fromBase64(JETTON_MINTER_CODE_BOC);

  // Minter data (live KRNT master layout): total_supply=0, admin,
  // content ref, 2 trailing zero bits. The wallet code is embedded in
  // the minter code cell, so data carries no wallet-code ref.
  const data = beginCell()
    .storeCoins(0)
    .storeAddress(admin)
    .storeRef(content)
    .storeUint(0, 2)
    .endCell();

  const stateInit: StateInit = { code: minterCode, data };
  const masterAddress = contractAddress(0, stateInit);

  // Deploy body (op 0x642b7d07): query_id, admin, a ref to the
  // internal-transfer message the minter forwards to the admin's jetton
  // wallet (minting the initial supply), and the TON amount forwarded
  // to that wallet. Same shape as the KRNT master's deploy transaction.
  const internalTransfer = beginCell()
    .storeUint(JETTON_INTERNAL_TRANSFER_OPCODE, 32)
    .storeUint(0, 64)
    .storeCoins(params.initialSupply)
    .storeAddress(masterAddress)
    .storeAddress(admin) // response (excess) address
    .storeCoins(0) // forward TON amount
    .storeMaybeRef(null)
    .endCell();

  const payload = beginCell()
    .storeUint(JETTON_DEPLOY_OPCODE, 32)
    .storeUint(0, 64)
    .storeAddress(admin)
    .storeRef(internalTransfer)
    .storeCoins(WALLET_FORWARD_VALUE)
    .endCell();

  return {
    masterAddress,
    stateInit,
    stateInitBoc: beginCell().store(storeStateInit(stateInit)).endCell().toBoc().toString('base64'),
    payloadBoc: payload.toBoc().toString('base64'),
    amount: JETTON_DEPLOY_VALUE.toString(),
  };
}
