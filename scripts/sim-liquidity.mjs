// Liquidity simulations — NO real funds. Read-only eth_calls + state-override
// eth_calls against public RPCs, plus offline STON.fi payload construction.
// Run: node scripts/sim-liquidity.mjs
import { createPublicClient, http, encodeFunctionData, decodeFunctionResult, keccak256, encodeAbiParameters, parseAbiParameters, getAddress } from 'viem';

const FACTORY_ABI = [
  { type: 'function', name: 'getPair', stateMutability: 'view', inputs: [{ type: 'address' }, { type: 'address' }], outputs: [{ type: 'address' }] },
  { type: 'function', name: 'createPair', stateMutability: 'nonpayable', inputs: [{ type: 'address' }, { type: 'address' }], outputs: [{ type: 'address' }] },
];
const PAIR_ABI = [
  { type: 'function', name: 'getReserves', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint112' }, { type: 'uint112' }, { type: 'uint32' }] },
  { type: 'function', name: 'token0', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { type: 'function', name: 'token1', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { type: 'function', name: 'totalSupply', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { type: 'function', name: 'balanceOf', stateMutability: 'view', inputs: [{ type: 'address' }], outputs: [{ type: 'uint256' }] },
];
const ROUTER_ABI = [
  { type: 'function', name: 'factory', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { type: 'function', name: 'WETH', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { type: 'function', name: 'getAmountsOut', stateMutability: 'view', inputs: [{ type: 'uint256' }, { type: 'address[]' }], outputs: [{ type: 'uint256[]' }] },
  { type: 'function', name: 'quote', stateMutability: 'pure', inputs: [{ type: 'uint256' }, { type: 'uint256' }, { type: 'uint256' }], outputs: [{ type: 'uint256' }] },
  { type: 'function', name: 'addLiquidity', stateMutability: 'nonpayable', inputs: [{ type: 'address' }, { type: 'address' }, { type: 'uint256' }, { type: 'uint256' }, { type: 'uint256' }, { type: 'uint256' }, { type: 'address' }, { type: 'uint256' }], outputs: [{ type: 'uint256' }, { type: 'uint256' }, { type: 'uint256' }] },
  { type: 'function', name: 'removeLiquidity', stateMutability: 'nonpayable', inputs: [{ type: 'address' }, { type: 'address' }, { type: 'uint256' }, { type: 'uint256' }, { type: 'uint256' }, { type: 'address' }, { type: 'uint256' }], outputs: [{ type: 'uint256' }, { type: 'uint256' }] },
];
const ERC20_ABI = [
  { type: 'function', name: 'balanceOf', stateMutability: 'view', inputs: [{ type: 'address' }], outputs: [{ type: 'uint256' }] },
  { type: 'function', name: 'allowance', stateMutability: 'view', inputs: [{ type: 'address' }, { type: 'address' }], outputs: [{ type: 'uint256' }] },
];

const ZERO = '0x0000000000000000000000000000000000000000';
const TEST = '0x1111111111111111111111111111111111111111';

function client(urls) {
  return createPublicClient({ transport: http(urls[0]) });
}
async function tryRpc(urls, fn, label) {
  let lastErr;
  for (const u of urls) {
    try { return await fn(client([u])); } catch (e) { lastErr = e; console.log(`  [rpc fail ${label} @ ${u}] ${String(e.message || e).slice(0, 140)}`); }
  }
  throw lastErr;
}
const read = (c, address, abi, functionName, args = []) => c.readContract({ address, abi, functionName, args });
const slotKey = (addr, slot) => keccak256(encodeAbiParameters(parseAbiParameters('address, uint256'), [addr, BigInt(slot)]));
const slotKey2 = (owner, spender, slot) => keccak256(encodeAbiParameters(parseAbiParameters('address, bytes32'), [spender, slotKey(owner, slot)]));
const word = (v) => '0x' + v.toString(16).padStart(64, '0');

async function findBalanceSlot(c, token, holder, expected) {
  for (let s = 0; s < 12; s++) {
    const v = await c.getStorageAt({ address: token, slot: slotKey(holder, s) });
    if (BigInt(v) === expected && expected > 0n) return s;
  }
  return -1;
}
async function ethCallWithOverride(c, { from, to, data, override }) {
  return c.request({ method: 'eth_call', params: [{ from, to, data }, 'latest', override] });
}

async function main() {
  console.log('=== BSC PancakeSwap V2 ===');
  const bscUrls = ['https://bsc-rpc.publicnode.com', 'https://bsc-dataseed.binance.org', 'https://bsc-dataseed1.defibit.io'];
  const FACTORY = '0xcA143Ce32Fe78f1f7019d7d551a6402fC5350c73';
  const ROUTER = '0x10ED43C718714eb63d5aA57B78B54704E256024E';
  const KRNT = '0xA0dcd9f952842E2e2e5E5441CC50007d169AcE5B';
  const WBNB = '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c';

  const bsc = await tryRpc(bscUrls, async (c) => {
    const rf = await read(c, ROUTER, ROUTER_ABI, 'factory');
    console.log(`router.factory() = ${rf}  match=${rf.toLowerCase() === FACTORY.toLowerCase()}`);
    const pair = await read(c, FACTORY, FACTORY_ABI, 'getPair', [KRNT, WBNB]);
    console.log(`factory.getPair(KRNT, WBNB) = ${pair}`);
    const [t0, t1] = await Promise.all([read(c, pair, PAIR_ABI, 'token0'), read(c, pair, PAIR_ABI, 'token1')]);
    const [r0, r1] = await read(c, pair, PAIR_ABI, 'getReserves');
    const ts = await read(c, pair, PAIR_ABI, 'totalSupply');
    console.log(`token0=${t0} token1=${t1}`);
    console.log(`reserves: r0=${r0} r1=${r1} totalSupplyLP=${ts}`);
    const krntIs0 = t0.toLowerCase() === KRNT.toLowerCase();
    const rK = krntIs0 ? r0 : r1, rW = krntIs0 ? r1 : r0;
    console.log(`KRNT reserve=${rK} (${Number(rK) / 1e18} KRNT), WBNB reserve=${rW} (${Number(rW) / 1e18} WBNB)`);
    // getAmountsOut sanity vs 0.25%-fee math: 1 WBNB -> KRNT
    const inAmt = 10n ** 18n;
    const outs = await read(c, ROUTER, ROUTER_ABI, 'getAmountsOut', [inAmt, [WBNB, KRNT]]);
    const expected = (inAmt * 9975n * rK) / (rW * 10000n + inAmt * 9975n);
    console.log(`getAmountsOut(1 WBNB -> KRNT) = ${outs[1]} ; manual 0.25% math = ${expected} ; equal=${outs[1] === expected}`);
    return { c, pair, rK, rW, ts, krntIs0 };
  }, 'bsc-reads');
  const { c, pair, rK, rW, ts } = bsc;

  console.log('\n--- createPair eth_call simulation (non-existent pair) ---');
  const ghost = '0x000000000000000000000000000000000000dEaD';
  const existing = await read(c, FACTORY, FACTORY_ABI, 'getPair', [KRNT, ghost]);
  console.log(`getPair(KRNT, ghost) = ${existing} (zero = does not exist)`);
  const createData = encodeFunctionData({ abi: FACTORY_ABI, functionName: 'createPair', args: [KRNT, ghost] });
  const created = await c.call({ to: FACTORY, data: createData, account: TEST });
  const wouldBe = decodeFunctionResult({ abi: FACTORY_ABI, functionName: 'createPair', data: created.data });
  console.log(`createPair eth_call -> would-be pair address = ${wouldBe}`);

  console.log('\n--- storage slot probing ---');
  const pairKrntBal = await read(c, KRNT, ERC20_ABI, 'balanceOf', [pair]);
  const pairWbnbBal = await read(c, WBNB, ERC20_ABI, 'balanceOf', [pair]);
  const krntBalSlot = await findBalanceSlot(c, KRNT, pair, pairKrntBal);
  const wbnbBalSlot = await findBalanceSlot(c, WBNB, pair, pairWbnbBal);
  const zeroLp = await read(c, pair, PAIR_ABI, 'balanceOf', [ZERO]);
  const lpBalSlot = await findBalanceSlot(c, pair, ZERO, zeroLp);
  console.log(`KRNT balanceOf slot=${krntBalSlot} (pair bal ${pairKrntBal})`);
  console.log(`WBNB balanceOf slot=${wbnbBalSlot} (pair bal ${pairWbnbBal})`);
  console.log(`LP balanceOf slot=${lpBalSlot} (zero-addr bal ${zeroLp})`);

  // amounts: 1% of KRNT reserve, optimal WBNB via quote
  const amtK = rK / 100n;
  const amtW = await read(c, ROUTER, ROUTER_ABI, 'quote', [amtK, rK, rW]);
  console.log(`\naddLiquidity sim amounts: KRNT=${amtK} WBNB(quote)=${amtW}`);

  async function buildOverride({ krntBal, wbnbBal, lpBal }) {
    const ov = {};
    const put = (token, diff) => { ov[token] = { stateDiff: diff }; };
    const krntDiff = {}, wbnbDiff = {}, lpDiff = {};
    if (krntBal !== undefined) {
      krntDiff[slotKey(TEST, krntBalSlot)] = word(krntBal);
      krntDiff[slotKey2(TEST, ROUTER, krntBalSlot + 1)] = word(krntBal);
    }
    if (wbnbBal !== undefined) {
      wbnbDiff[slotKey(TEST, wbnbBalSlot)] = word(wbnbBal);
      wbnbDiff[slotKey2(TEST, ROUTER, wbnbBalSlot + 1)] = word(wbnbBal);
    }
    if (lpBal !== undefined) {
      lpDiff[slotKey(TEST, lpBalSlot)] = word(lpBal);
      lpDiff[slotKey2(TEST, ROUTER, lpBalSlot + 1)] = word(lpBal);
    }
    if (Object.keys(krntDiff).length) put(KRNT, krntDiff);
    if (Object.keys(wbnbDiff).length) put(WBNB, wbnbDiff);
    if (Object.keys(lpDiff).length) put(pair, lpDiff);
    return ov;
  }

  console.log('\n--- addLiquidity eth_call with state overrides ---');
  // re-read reserves immediately before the call so expected math is exact
  {
    const [fr0, fr1] = await read(c, pair, PAIR_ABI, 'getReserves');
    const fts = await read(c, pair, PAIR_ABI, 'totalSupply');
    console.log(`fresh reserves r0=${fr0} r1=${fr1} TS=${fts} (drift vs first read: ${fr0 !== rK || fr1 !== rW ? 'YES' : 'no'})`);
    bsc.rK = fr0; bsc.rW = fr1; bsc.ts = fts;
  }
  const rK2 = bsc.rK, rW2 = bsc.rW, ts2 = bsc.ts;
  const override = await buildOverride({ krntBal: amtK * 2n, wbnbBal: amtW * 2n });
  // verify overrides took effect: allowance reads under override
  try {
    const allowData = encodeFunctionData({ abi: ERC20_ABI, functionName: 'allowance', args: [TEST, ROUTER] });
    const allowRes = await ethCallWithOverride(c, { from: TEST, to: KRNT, data: allowData, override });
    console.log(`KRNT allowance(TEST,router) under override = ${BigInt(allowRes)} (expected ${amtK * 2n})`);
  } catch (e) { console.log(`allowance override check failed: ${String(e.message || e).slice(0, 200)}`); }
  const deadline = BigInt(Math.floor(Date.now() / 1000) + 1200);
  const addData = encodeFunctionData({ abi: ROUTER_ABI, functionName: 'addLiquidity', args: [KRNT, WBNB, amtK, amtW, (amtK * 995n) / 1000n, (amtW * 995n) / 1000n, TEST, deadline] });
  try {
    const res = await ethCallWithOverride(c, { from: TEST, to: ROUTER, data: addData, override });
    const [aK, aW, liq] = decodeFunctionResult({ abi: ROUTER_ABI, functionName: 'addLiquidity', data: res });
    const expectedLiq = (aK * ts2) / rK2 < (aW * ts2) / rW2 ? (aK * ts2) / rK2 : (aW * ts2) / rW2;
    console.log(`addLiquidity -> amountKRNT=${aK} amountWBNB=${aW} liquidity=${liq}`);
    console.log(`expected liquidity (min(amt*TS/reserve), fresh reserves) = ${expectedLiq} ; equal=${liq === expectedLiq}`);
    console.log(`pool share after = ${(Number(liq) / Number(ts2 + liq) * 100).toFixed(4)}%`);
  } catch (e) {
    console.log(`addLiquidity override call failed: ${String(e.message || e).slice(0, 300)}`);
    // revert analysis: plain call without override (expect transferFrom revert)
    try { await c.call({ to: ROUTER, data: addData, account: TEST }); } catch (e2) { console.log(`plain call revert: ${String(e2.shortMessage || e2.message || e2).slice(0, 200)}`); }
  }

  console.log('\n--- removeLiquidity eth_call with state overrides ---');
  const [rr0, rr1] = await read(c, pair, PAIR_ABI, 'getReserves');
  const rts = await read(c, pair, PAIR_ABI, 'totalSupply');
  const lpAmt = rts / 100n;
  const override2 = await buildOverride({ lpBal: lpAmt });
  const remData = encodeFunctionData({ abi: ROUTER_ABI, functionName: 'removeLiquidity', args: [KRNT, WBNB, lpAmt, 0n, 0n, TEST, deadline] });
  try {
    const res = await ethCallWithOverride(c, { from: TEST, to: ROUTER, data: remData, override: override2 });
    const [aK, aW] = decodeFunctionResult({ abi: ROUTER_ABI, functionName: 'removeLiquidity', data: res });
    console.log(`removeLiquidity(${lpAmt} LP) -> KRNT=${aK} WBNB=${aW}`);
    console.log(`expected (fresh reserves) KRNT=${(lpAmt * rr0) / rts} WBNB=${(lpAmt * rr1) / rts} ; equal=${aK === (lpAmt * rr0) / rts && aW === (lpAmt * rr1) / rts}`);
  } catch (e) { console.log(`removeLiquidity override call failed: ${String(e.message || e).slice(0, 300)}`); }

  console.log('\n=== Per-chain PancakeSwap V2 verification (ETH / Arbitrum / Base) ===');
  const lc = (a) => a.toLowerCase();
  const chains = [
    { name: 'Ethereum', urls: ['https://ethereum-rpc.publicnode.com', 'https://1rpc.io/eth', 'https://eth.drpc.org', 'https://cloudflare-eth.com'], factory: lc('0x1097053Fd2ea711dad45caCcc45EfF7548fCB362'), router: lc('0xEfF92A263d31888d860bD50809A8D171709b7b1c'), weth: lc('0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2'), usdt: lc('0xdAC17F958D2ee523a2206206994597C13D831ec7'), usdc: lc('0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48') },
    { name: 'Arbitrum', urls: ['https://arbitrum-one-rpc.publicnode.com', 'https://arb1.arbitrum.io/rpc', 'https://1rpc.io/arb'], factory: lc('0x02a84c1b3BBD7401a5f7fa98a384EBC70bB5749E'), router: lc('0x8cFe327CEc66d1C090Dd72bd0FF11d690C33a2Eb'), weth: lc('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'), usdt: lc('0xFd086bc7CD5C481DCC9C85ebE478A1C0b69FCbb9'), usdc: lc('0xaf88d065e77c8cC2239327C5EDb3A432268e5831') },
    { name: 'Base', urls: ['https://base-rpc.publicnode.com', 'https://mainnet.base.org', 'https://1rpc.io/base'], factory: lc('0x02a84c1b3BBD7401a5f7fa98a384EBC70bB5749E'), router: lc('0x8cFe327CEc66d1C090Dd72bd0FF11d690C33a2Eb'), weth: lc('0x4200000000000000000000000000000000000006'), usdt: lc('0x7F5c764cBc14f9669B88837ca1490cCa17c31607'), usdc: lc('0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913') },
  ];
  for (const ch of chains) {
    try {
      await tryRpc(ch.urls, async (cc) => {
        const rf = await read(cc, ch.router, ROUTER_ABI, 'factory');
        const rw = await read(cc, ch.router, ROUTER_ABI, 'WETH');
        console.log(`${ch.name}: router.factory()=${rf} match=${rf.toLowerCase() === ch.factory.toLowerCase()} router.WETH()=${rw} match=${rw.toLowerCase() === ch.weth.toLowerCase()}`);
        for (const [label, tok] of [['USDT', ch.usdt], ['USDC', ch.usdc]]) {
          const p = await read(cc, ch.factory, FACTORY_ABI, 'getPair', [ch.weth, tok]);
          if (p === ZERO) { console.log(`  getPair(WETH,${label}) = none`); continue; }
          const [r0, r1] = await read(cc, p, PAIR_ABI, 'getReserves');
          console.log(`  getPair(WETH,${label}) = ${p} reserves=(${r0}, ${r1}) nonZero=${r0 > 0n && r1 > 0n}`);
        }
      }, ch.name);
    } catch (e) { console.log(`${ch.name}: FAILED ${String(e.message || e).slice(0, 160)}`); }
  }

  console.log('\n=== TON / STON.fi v2 ===');
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function retry(fn, label, tries = 6) {
    let err;
    for (let i = 0; i < tries; i++) {
      try { return await fn(); } catch (e) { err = e; console.log(`  [retry ${label} #${i + 1}] ${String(e.message || e).slice(0, 100)}`); await sleep(1500 * (i + 1)); }
    }
    throw err;
  }
  const { Client, routerFactory, dexFactory } = await import('@ston-fi/sdk');
  const { StonApiClient } = await import('@ston-fi/api');
  const stonApi = new StonApiClient();
  const sdkRouters = await retry(() => stonApi.getRouters(), 'getRouters');
  console.log(`routers: ${sdkRouters.length}; router object keys: ${Object.keys(sdkRouters[0]).join(',')}`);
  const cpiRouters = sdkRouters.filter((r) => r.majorVersion === 2 && String(r.routerType).toLowerCase().includes('constant'));
  console.log(`v2 constant-product routers: ${cpiRouters.length}`);
  for (const r of cpiRouters.slice(0, 6)) console.log(`  ${r.address} v${r.majorVersion}.${r.minorVersion} type=${r.routerType} poolCreationEnabled=${r.poolCreationEnabled} pton=${r.ptonMasterAddress}`);
  const cpi = cpiRouters.find((r) => r.poolCreationEnabled) || cpiRouters[0];
  console.log(`chosen CPI router for new pools: ${cpi.address} (poolCreationEnabled=${cpi.poolCreationEnabled})`);
  const client = new Client({ endpoint: 'https://toncenter.com/api/v2/jsonRPC', stonApiClient: stonApi });
  const router = client.open(routerFactory(cpi));
  const { pTON: PtonCls } = dexFactory(cpi);
  const ptonAddr = cpi.ptonMasterAddress;
  const proxyTon = new PtonCls(ptonAddr);
  const USDT = 'EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs';
  const user = 'UQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJKZ'; // burn/test address, build-only
  const poolAddr = await retry(() => router.getPoolAddressByJettonMinters({ token0: USDT, token1: ptonAddr }), 'getPoolAddress');
  console.log(`router.getPoolAddressByJettonMinters(USDT, pTON) = ${poolAddr.toString()}`);
  const pairPools = await retry(() => stonApi.getPoolsByAssetPair({ asset0Address: ptonAddr, asset1Address: USDT }), 'getPoolsByAssetPair').catch((e) => { console.log(`getPoolsByAssetPair err ${e.message}`); return []; });
  console.log(`API pools for pTON/USDT: ${pairPools.length}`);
  for (const p of pairPools.slice(0, 4)) console.log(`  pool ${p.address} router=${p.routerAddress} t0=${p.token0Address} t1=${p.token1Address} reserve0=${p.reserve0} reserve1=${p.reserve1} lpSupply=${p.lpTotalSupply} deprecated=${p.deprecated}`);
  const live = pairPools.find((p) => p.address === poolAddr.toString()) || pairPools[0];
  console.log(`deterministic address matches an API pool: ${pairPools.some((p) => p.address === poolAddr.toString())}`);

  const tonTx = await retry(() => router.getProvideLiquidityTonTxParams({
    userWalletAddress: user, proxyTon, otherTokenAddress: USDT,
    sendAmount: 1000000000n, minLpOut: 1n,
  }), 'provideTon');
  console.log(`provide-TON tx: to=${tonTx.to.toString()} value=${tonTx.value} bodyHash=${tonTx.body.hash().toString('hex').slice(0, 16)}…`);
  const jetTx = await retry(() => router.getProvideLiquidityJettonTxParams({
    userWalletAddress: user, sendTokenAddress: USDT, otherTokenAddress: ptonAddr,
    sendAmount: 1000000n, minLpOut: 1n,
  }), 'provideJetton');
  console.log(`provide-USDT tx: to=${jetTx.to.toString()} value=${jetTx.value} bodyHash=${jetTx.body.hash().toString('hex').slice(0, 16)}…`);
  const slice = jetTx.body.beginParse();
  const op = slice.loadUint(32);
  console.log(`jetton transfer opcode = 0x${op.toString(16)} (expected 0xf8a7ea5)`);
  // forward payload opcode (PROVIDE_LP)
  try {
    slice.loadUint(64); slice.loadCoins(); slice.loadAddress(); slice.loadAddress();
    slice.loadMaybeRef(); slice.loadCoins();
    const fwd = slice.loadBit() ? slice.loadRef().beginParse() : null;
    if (fwd) console.log(`forward payload opcode = 0x${fwd.loadUint(32).toString(16)} (PROVIDE_LP)`);
  } catch (e) { console.log(`forward payload parse: ${String(e.message || e).slice(0, 120)}`); }
  if (live) {
    const liveRouterInfo = sdkRouters.find((r) => r.address === live.routerAddress) || cpi;
    const { Pool: PoolCls } = dexFactory(liveRouterInfo);
    const pool = client.open(new PoolCls(live.address));
    const burnTx = await retry(() => pool.getBurnTxParams({ amount: 1000000n, userWalletAddress: user }), 'burn');
    console.log(`burn tx: to=${burnTx.to.toString()} value=${burnTx.value} bodyHash=${burnTx.body.hash().toString('hex').slice(0, 16)}…`);
    const bs = burnTx.body.beginParse();
    console.log(`burn body first opcode = 0x${bs.loadUint(32).toString(16)} (jetton burn 0x595f07bc expected)`);
    const data = await retry(() => pool.getPoolData(), 'poolData');
    console.log(`on-chain pool data: reserve0=${data.reserve0} reserve1=${data.reserve1} totalSupplyLP=${data.totalSupplyLP} lpFee=${data.lpFee} router=${data.routerAddress.toString()}`);
    console.log(`API reserves match on-chain: ${String(data.reserve0) === String(live.reserve0) && String(data.reserve1) === String(live.reserve1)}`);
  }
  // non-existent pool: KRNT jetton vs USDT (check API first)
  const KRNT_TON = 'EQCxjVmStoNp6wNIjMFkUDcR29ujLkRvRrTKmsI-f5G8r_M-';
  const krntPools = await retry(() => stonApi.getPoolsByAssetPair({ asset0Address: KRNT_TON, asset1Address: USDT }), 'krntPools').catch(() => []);
  console.log(`API pools KRNT/USDT: ${krntPools.length}`);
  const krntPoolAddr = await retry(() => router.getPoolAddressByJettonMinters({ token0: KRNT_TON, token1: USDT }), 'krntPoolAddr');
  console.log(`deterministic KRNT/USDT pool address = ${krntPoolAddr.toString()}`);
  const acc = await retry(() => client.getContractState(krntPoolAddr), 'contractState');
  console.log(`pool account state = ${acc.state} (uninit/nonexistent => created on first provide)`);
  // wallet pools endpoint shape (positions discovery) — use a known LP holder: pool itself has none; use router address as dummy
  const wp = await retry(() => stonApi.getWalletPools(user), 'walletPools').catch((e) => { console.log(`getWalletPools err ${String(e.message || e).slice(0, 120)}`); return null; });
  if (wp) console.log(`getWalletPools(test addr) -> ${JSON.stringify(wp).slice(0, 200)}`);
  console.log('\nDONE');
}
main().catch((e) => { console.error('FATAL', e); process.exit(1); });
