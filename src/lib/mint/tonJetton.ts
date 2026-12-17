// TON jetton deployment — standard TEP-74 jetton minter + wallet contracts.
//
// Code cells: the standard compiled jetton-minter / jetton-wallet code as
// shipped by @ton-community/assets-sdk v0.0.5 (the TON Community assets
// SDK; its contracts are built from the canonical ton-blockchain
// token-contract sources). Cell hashes are pinned below so the deployed
// code can be audited against the package:
//   minter code hash 0571976c63ec1b7550230a2609dbedb36e1b64ef8d022a16b34ea57063185b2f
//   wallet code hash a760d629d5343e76d045017d9dc216fc8a307a8377815feb2b0a5c490e733486
//
// Flow (the standard jetton deploy): one internal message to the computed
// minter address carrying the StateInit (code + data with totalSupply 0,
// admin = deployer, TEP-64 on-chain metadata content, wallet code) and a
// mint body (op 21) that mints the initial supply to the admin's jetton
// wallet. The minter address is a deterministic function of the StateInit,
// so it is known before sending.

export const JETTON_MINTER_CODE_BOC = 'te6cckECDgEAAqMAART/APSkE/S88sgLAQIBYgILAgLMAwoB9dkGOASS+B8ADoaYGAuNhJL4HwfSB9IBj9ABi465D9ABj9ABg51NoAAWmP6Z/2omh9AH0gamoYQAqpOF1HGZqamxsommOC+XAkgX0gfQBqGBBoQDBrkP0AGBKIGigheASKUCgZ5CgCfQEsZ4tmZmT2qnBBCD3uy+8pOF1AQE9I7gNjc3AfoA+kD4KFQSBnBUIBNUFAPIUAT6AljPFgHPFszJIsjLARL0APQAywDJ+QBwdMjLAsoHy//J0FAGxwXy4EqhA0VFyFAE+gJYzxbMzMntVAH6QDAg1wsBwwCRW+MN4IIQLHa5c1JwuuMCNTc3I8AD4wI1AsAEBQYICQA+ghDVMnbbcIAQyMsFUAPPFiL6AhLLassfyz/JgEL7AAH+Nl8DggiYloAVoBW88uBLAvpA0wAwlcghzxbJkW3ighDRc1QAcIAYyMsFUAXPFiT6AhTLahPLHxTLPyP6RDBwuo4z+ChEA3BUIBNUFAPIUAT6AljPFgHPFszJIsjLARL0APQAywDJ+QBwdMjLAsoHy//J0M8WlmwicAHLAeL0AAcACsmAQPsAADQzUDXHBfLgSQP6QDBZyFAE+gJYzxbMzMntVABCjhhRJMcF8uBJ1DBDAMhQBPoCWM8WzMzJ7VTgXwWED/LwAJOz8FCIBuCoQCaoKAeQoAn0BLGeLAOeLZmSRZGWAiXoAegBlgGSQfIA4OmRlgWUD5f/k6DvADGRlgqxniygCfQEJ5bWJZmZkuP2AQIDemAMDQB9rbz2omh9AH0gamoYNhj8FAC4KhAJqgoB5CgCfQEsZ4sA54tmZJFkZYCJegB6AGWAZPyAODpkZYFlA+X/5OhAAB+vFvaiaH0AfSBqahg/qpBAkHLobw==';
export const JETTON_WALLET_CODE_BOC = 'te6cckECEgEAAzQAART/APSkE/S88sgLAQIBYgIRAgLMAwYCAdQEBQDDCDHAJJfBOAB0NMDAXGwlRNfA/AL4PpA+kAx+gAxcdch+gAx+gAwc6m0AALTH4IQD4p+pVIgupUxNFnwCOCCEBeNRRlSILqWMUREA/AJ4DWCEFlfB7y6k1nwCuBfBIQP8vCAAET6RDBwuvLhTYAIBSAcOAgEgCAoB8QD0z/6APpAIfAB7UTQ+gD6QPpA1DBRNqFSKscF8uLBKML/8uLCVDRCcFQgE1QUA8hQBPoCWM8WAc8WzMkiyMsBEvQA9ADLAMkg+QBwdMjLAsoHy//J0AT6QPQEMfoAINdJwgDy4sR3gBjIywVQCM8WcPoCF8trE8yAJAK6CEBeNRRnIyx8Zyz9QB/oCIs8WUAbPFiX6AlADzxbJUAXMI5FykXHiUAioE6CCCOThwKoAggiYloCgoBS88uLFBMmAQPsAECPIUAT6AljPFgHPFszJ7VQD9ztRND6APpA+kDUMAjTP/oAUVGgBfpA+kBTW8cFVHNtcFQgE1QUA8hQBPoCWM8WAc8WzMkiyMsBEvQA9ADLAMn5AHB0yMsCygfL/8nQUA3HBRyx8uLDCvoAUaihggiYloCCCJiWgBK2CKGCCOThwKAYoSfjDyXXCwHDACOALDA0AcFJ5oBihghBzYtCcyMsfUjDLP1j6AlAHzxZQB88WyXGAEMjLBSTPFlAG+gIVy2oUzMlx+wAQJBAjAA4QSRA4N18EAHbCALCOIYIQ1TJ223CAEMjLBVAIzxZQBPoCFstqEssfEss/yXL7AJM1bCHiA8hQBPoCWM8WAc8WzMntVAIBIA8QANs7UTQ+gD6QPpA1DAH0z/6APpAMFFRoVJJxwXy4sEnwv/y4sKCCOThwKoAFqAWvPLiw4IQe92X3sjLHxXLP1AD+gIizxYBzxbJcYAYyMsFJM8WcPoCy2rMyYBA+wBAE8hQBPoCWM8WAc8WzMntVIACDIAg1yHtRND6APpA+kDUMATTH4IQF41FGVIguoIQe92X3hO6ErHy4sXTPzH6ADAToFAjyFAE+gJYzxYBzxbMye1UgABug9gXaiaH0AfSB9IGoYfCn2Es=';
export const JETTON_MINTER_CODE_HASH = '0571976c63ec1b7550230a2609dbedb36e1b64ef8d022a16b34ea57063185b2f';
export const JETTON_WALLET_CODE_HASH = 'a760d629d5343e76d045017d9dc216fc8a307a8377815feb2b0a5c490e733486';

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

const JETTON_MINT_OPCODE = 21;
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
  const walletCode = Cell.fromBase64(JETTON_WALLET_CODE_BOC);
  const minterCode = Cell.fromBase64(JETTON_MINTER_CODE_BOC);

  // Minter data: total_supply=0, admin, content ref, wallet-code ref.
  const data = beginCell()
    .storeCoins(0)
    .storeAddress(admin)
    .storeRef(content)
    .storeRef(walletCode)
    .endCell();

  const stateInit: StateInit = { code: minterCode, data };
  const masterAddress = contractAddress(0, stateInit);

  // Mint body: op 21, query_id, to=admin, wallet forward value, and a ref
  // to the internal-transfer message the minter forwards to the wallet.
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
    .storeUint(JETTON_MINT_OPCODE, 32)
    .storeUint(0, 64)
    .storeAddress(admin)
    .storeCoins(WALLET_FORWARD_VALUE)
    .storeRef(internalTransfer)
    .endCell();

  return {
    masterAddress,
    stateInit,
    stateInitBoc: beginCell().store(storeStateInit(stateInit)).endCell().toBoc().toString('base64'),
    payloadBoc: payload.toBoc().toString('base64'),
    amount: JETTON_DEPLOY_VALUE.toString(),
  };
}
