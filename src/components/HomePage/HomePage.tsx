"use client";

import type { NextPage } from 'next';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import type { ComponentType } from 'react';
import { Contract, JsonRpcProvider, BrowserProvider, formatUnits, parseUnits, Eip1193Provider } from 'ethers';
import styles from './index.module.css';
import { useAccount } from 'wagmi';
import ButtonFaq from '../ButtonElement/ButtonFaq';
import Link from 'next/link';
// Typed alias for the web component to satisfy TS JSX types
const W3mButton: ComponentType<any> = 'w3m-button' as unknown as ComponentType<any>;

// تعریف نوع برای window.ethereum
declare global {
  interface Window {
    ethereum?: Eip1193Provider;
  }
}


// آدرس‌های PancakeSwap Router
const PANCAKESWAP_ROUTER_ADDRESS = '0x10ED43C718714eb63d5aA57B78B54704E256024E';
const KRNT_ADDRESS = '0xA0dcd9f952842E2e2e5E5441CC50007d169AcE5B';
const WBNB_ADDRESS = '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c';

// URL RPC BNB Mainnet (نود عمومی)
const BNB_MAINNET_RPC_URL = 'https://bsc-dataseed.binance.org/';

// ABI‌ها
const PANCAKESWAP_ROUTER_ABI = [
  'function swapExactTokensForTokens(uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline) external returns (uint[] memory amounts)',
  'function swapTokensForExactTokens(uint amountOut, uint amountInMax, address[] calldata path, address to, uint deadline) external returns (uint[] memory amounts)',
  'function getAmountsOut(uint amountIn, address[] calldata path) external view returns (uint[] memory amounts)',
  'function getAmountsIn(uint amountOut, address[] calldata path) external view returns (uint[] memory amounts)'
];
const ERC20_ABI = [
  'function approve(address spender, uint256 amount) public returns (bool)',
  'function balanceOf(address account) public view returns (uint256)',
  'function allowance(address owner, address spender) public view returns (uint256)'
];

// Fallback rate, used ONLY if the live pool quote cannot be fetched.
// The displayed estimate normally comes from PancakeSwap getAmountsOut.
const SWAP_RATE = 23315.3; // 1 BNB = 23,315.3 KRNT (fallback)
const SLIPPAGE_BPS = BigInt(50); // 0.5% slippage tolerance on the minimum received

const HomePage: NextPage = () => {
  const { address, isConnected } = useAccount();
  const [amountIn, setAmountIn] = useState<string>('0');
  const [amountOut, setAmountOut] = useState<string>('0');
  const [minOut, setMinOut] = useState<string>('0');
  const [quoteLive, setQuoteLive] = useState<boolean>(false);
  const [rateText, setRateText] = useState<string>('1 KRNT = 0.00004289 WBNB');
  const [krntBalance, setKrntBalance] = useState<string>('0');
  const [bnbBalance, setBnbBalance] = useState<string>('0');
  const [loading, setLoading] = useState<boolean>(false);
  const [swapDirection, setSwapDirection] = useState<'KRNT_TO_BNB' | 'BNB_TO_KRNT'>('KRNT_TO_BNB');

  // گرفتن موجودی KRNT
  const fetchBalance = async (ownerAddress: string) => {
    const provider = new JsonRpcProvider(BNB_MAINNET_RPC_URL);
    const krntContract = new Contract(KRNT_ADDRESS, ERC20_ABI, provider);
    const balance = await krntContract.balanceOf(ownerAddress);
    setKrntBalance(formatUnits(balance, 18));
  };

  // گرفتن موجودی WBNB
  const fetchBnbBalance = async (ownerAddress: string) => {
    const provider = new JsonRpcProvider(BNB_MAINNET_RPC_URL);
    const wbnbContract = new Contract(WBNB_ADDRESS, ERC20_ABI, provider);
    const balance = await wbnbContract.balanceOf(ownerAddress);
    setBnbBalance(formatUnits(balance, 18));
  };

  // به روزرسانی موجودی‌ها هنگام تغییر آدرس اتصال
  useEffect(() => {
    if (address) {
      fetchBalance(address);
      fetchBnbBalance(address);
    } else {
      setKrntBalance('0');
      setBnbBalance('0');
    }
  }, [address]);

  // بعد از هر swap موجودی‌ها را به‌روزرسانی کن
  const updateBalances = (ownerAddress: string) => {
    fetchBalance(ownerAddress);
    fetchBnbBalance(ownerAddress);
  };

  const pathFor = (dir: 'KRNT_TO_BNB' | 'BNB_TO_KRNT') =>
    dir === 'KRNT_TO_BNB' ? [KRNT_ADDRESS, WBNB_ADDRESS] : [WBNB_ADDRESS, KRNT_ADDRESS];

  const applyQuote = (outWei: bigint, inWei: bigint, dir: 'KRNT_TO_BNB' | 'BNB_TO_KRNT') => {
    const out = formatUnits(outWei, 18);
    const min = (outWei * (BigInt(10000) - SLIPPAGE_BPS)) / BigInt(10000);
    setAmountOut(out);
    setMinOut(formatUnits(min, 18));
    setQuoteLive(true);
    if (inWei > BigInt(0)) {
      const rate = Number(outWei) / Number(inWei);
      setRateText(
        dir === 'KRNT_TO_BNB'
          ? `1 KRNT = ${rate.toFixed(8)} WBNB`
          : `1 WBNB = ${rate.toLocaleString(undefined, { maximumFractionDigits: 2 })} KRNT`
      );
    }
  };

  const applyFallback = (val: string, dir: 'KRNT_TO_BNB' | 'BNB_TO_KRNT', fromOut: boolean) => {
    setQuoteLive(false);
    if (!val || Number(val) <= 0) {
      if (fromOut) setAmountIn('');
      else setAmountOut('');
      setMinOut('0');
      return;
    }
    if (fromOut) {
      const inEst = dir === 'KRNT_TO_BNB' ? parseFloat(val) * SWAP_RATE : parseFloat(val) / SWAP_RATE;
      setAmountIn(dir === 'KRNT_TO_BNB' ? inEst.toFixed(2) : inEst.toFixed(8));
      setMinOut((parseFloat(val) * 0.995).toString());
    } else {
      const outEst = dir === 'KRNT_TO_BNB' ? parseFloat(val) / SWAP_RATE : parseFloat(val) * SWAP_RATE;
      setAmountOut(dir === 'KRNT_TO_BNB' ? outEst.toFixed(8) : outEst.toFixed(2));
      setMinOut((outEst * 0.995).toString());
    }
    setRateText(dir === 'KRNT_TO_BNB' ? `1 KRNT = ${(1 / SWAP_RATE).toFixed(8)} WBNB` : `1 WBNB = ${SWAP_RATE.toLocaleString()} KRNT`);
  };

  // Live pool quote via PancakeSwap getAmountsOut / getAmountsIn (read-only).
  const fetchQuote = async (val: string, dir: 'KRNT_TO_BNB' | 'BNB_TO_KRNT', fromOut: boolean) => {
    if (!val || Number(val) <= 0) {
      applyFallback(val, dir, fromOut);
      return;
    }
    try {
      const provider = new JsonRpcProvider(BNB_MAINNET_RPC_URL);
      const router = new Contract(PANCAKESWAP_ROUTER_ADDRESS, PANCAKESWAP_ROUTER_ABI, provider);
      const wei = parseUnits(val, 18);
      if (fromOut) {
        const amounts = await router.getAmountsIn(wei, pathFor(dir));
        setAmountIn(formatUnits(amounts[0], 18));
        applyQuote(wei, amounts[0], dir);
      } else {
        const amounts = await router.getAmountsOut(wei, pathFor(dir));
        applyQuote(amounts[1], wei, dir);
      }
    } catch {
      applyFallback(val, dir, fromOut);
    }
  };

  // مقدار ورودی و خروجی را بر اساس جهت swap محاسبه کن (با نرخ زنده استخر)
  const handleAmountInChange = (val: string) => {
    setAmountIn(val);
    void fetchQuote(val, swapDirection, false);
  };

  const handleAmountOutChange = (val: string) => {
    setAmountOut(val);
    void fetchQuote(val, swapDirection, true);
  };

  // انجام سواپ با PancakeSwap Router (فعلاً با injected provider)
  const performSwap = async () => {
    if (!address || !amountIn || !amountOut || Number(amountIn) <= 0) {
      alert('Please connect wallet and enter valid amounts.');
      return;
    }

    if (!window.ethereum) {
      alert('Please install MetaMask or use an injected wallet.');
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const web3Provider = new BrowserProvider(window.ethereum);
      const signer = await web3Provider.getSigner();
      const fromToken = swapDirection === 'KRNT_TO_BNB' ? KRNT_ADDRESS : WBNB_ADDRESS;
      const toToken = swapDirection === 'KRNT_TO_BNB' ? WBNB_ADDRESS : KRNT_ADDRESS;
      const fromAmount = parseUnits(amountIn, 18);
      const toAmount = parseUnits(minOut && Number(minOut) > 0 ? minOut : amountOut, 18);
      const fromContract = new Contract(fromToken, ERC20_ABI, signer);
      const router = new Contract(PANCAKESWAP_ROUTER_ADDRESS, PANCAKESWAP_ROUTER_ABI, signer);

      const allowance = await fromContract.allowance(address, PANCAKESWAP_ROUTER_ADDRESS);

      if (allowance < fromAmount) {
        const approveTx = await fromContract.approve(PANCAKESWAP_ROUTER_ADDRESS, fromAmount);
        await approveTx.wait();
      }

      const deadline = Math.floor(Date.now() / 1000) + 1800;
      const path = [fromToken, toToken];

      const tx = await router.swapExactTokensForTokens(
        fromAmount,
        toAmount,
        path,
        address,
        deadline,
        {
          gasLimit: 300000,
          maxFeePerGas: parseUnits('3', 'gwei'),
          maxPriorityFeePerGas: parseUnits('1', 'gwei')
        }
      );

      await tx.wait();
      alert('Swap successful! Tx Hash: ' + tx.hash);
      updateBalances(address);
    } catch (error: unknown) {
      console.error('Swap failed:', error);
      let errorMessage = 'Swap failed! ';
      if (error instanceof Error) {
        if ('code' in error && (error as any).code === -32603) {
          errorMessage += 'Transaction failed on network. Please try again with higher gas limit.';
        } else if (error.message) {
          errorMessage += error.message;
        } else {
          errorMessage += 'Unknown error occurred.';
        }
      } else {
        errorMessage += 'Unknown error occurred.';
      }
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.home}>
      <div className={styles.bg} />
      <div className={styles.menu}>
        <div className={styles.logo}>
          <Image className={styles.photo2021110817252} width={55} height={56.2} sizes="100vw" alt="" src="/logo.png" />
          <b className={styles.kiba}>SARRAFF.in</b>
        </div>
        <div className={styles.menu1}>
          <div className={styles.logoDexfull}>
            <div className={styles.logoDexfullChild} />
          </div>
          <div className={styles.menu2}>
            <Link href="/" className={styles.menuItemHorizontalitem} style={{ textDecoration: 'none' }}>
              <div className={styles.title}>Home</div>
            </Link>
            <Link href="/learn/" className={styles.menuItemHorizontalitem1} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className={styles.title}>Learn</div>
            </Link>
            <Link href="/ton/" className={styles.menuItemHorizontalitem2} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className={styles.title}>TON</div>
              <div className={styles.iconWrapper}>
                <Image className={styles.iconbase} width={16} height={16} sizes="100vw" alt="" src="homePage/icon/base.svg" />
              </div>
            </Link>
            <Link href="/glossary/" className={styles.menuItemHorizontalitem2} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className={styles.title}>Glossary</div>
              <div className={styles.iconWrapper}>
                <Image className={styles.iconbase} width={16} height={16} sizes="100vw" alt="" src="homePage/icon/base.svg" />
              </div>
            </Link>
          </div>
        </div>
        <div className={styles.buttonFaq}>
        <Link href="/faq">
          <ButtonFaq
          text="FAQ"
          />
        </Link>
        </div>
        <div className={styles.itemRight}>
          <Link href="/faq/" aria-label="FAQ and help">
            <Image className={styles.iconuser} width={40} height={40} sizes="100vw" alt="" src="homePage/icon/user.svg" />
          </Link>
          <div className={styles.address}>
            <div className={styles.eth}>
              <div className={styles.iconcolorDot}>
                <Image className={styles.vectorIcon} width={6} height={6} sizes="100vw" alt="" src="homePage/icon/vector.svg" />
              </div>
              <div className={styles.bsc}>BSC</div>
            </div>
            <div className={styles.tag}>
              {isConnected && address ? (
                <div className={styles.title}>
                  {`${address.slice(0, 6)}...${address.slice(-4)}`}
                </div>
              ) : (
                <div className={styles.title} style={{ display: 'flex', alignItems: 'center' }}>
                  <W3mButton />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      <div className={styles.mainContent}>
        <div className={styles.mbListicon6}>
          <Image className={styles.coinIcon} width={52} height={32} sizes="100vw" alt="" src="homePage/icon/coin.svg" />
          <div className={styles.info}>
            <div className={styles.busdusdc}>
              <span className={styles.busd}>KRNT/</span>
              <b className={styles.usdc}>WBNB</b>
            </div>
            <Image className={styles.iconiconarrowExchangeSwap} width={24} height={24} sizes="100vw" alt="" src="homePage/icon/arrow-exchange-swap.svg" />
          </div>
        </div>
        <b className={styles.usdc1}>{rateText}</b>
        
        <div className={styles.cardExchange}>
          <div className={styles.pay}>
            <div className={styles.note}>
              <div className={styles.bsc}>Pay</div>
              <div className={styles.available0}>
                Available: {swapDirection === 'KRNT_TO_BNB'
                  ? (address ? krntBalance : '0') + ' KRNT'
                  : (address ? bnbBalance : '0') + ' WBNB'}
              </div>
            </div>
            <div className={styles.inputGroupwDropdown}>
              <div className={styles.dropdown}>
                <Image
                  className={styles.iconbase3}
                  width={24}
                  height={24}
                  sizes="100vw"
                  alt=""
                  src={swapDirection === 'KRNT_TO_BNB' ? 'homePage/icon/logo.svg' : 'liquidityPage/icon/ETH.svg'}
                />
                <span className={styles.label}>{swapDirection === 'KRNT_TO_BNB' ? 'KRNT' : 'WBNB'}</span>
              </div>
              <input
                className={styles.input}
                type="number"
                value={amountIn}
                onChange={(e) => handleAmountInChange(e.target.value)}
                placeholder="0"
                max={swapDirection === 'KRNT_TO_BNB' ? krntBalance : undefined}
              />
            </div>
          </div>
          {/* دکمه تغییر جهت swap */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '8px 0' }}>
            <button
              type="button"
              style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
              onClick={() => {
                setSwapDirection(swapDirection === 'KRNT_TO_BNB' ? 'BNB_TO_KRNT' : 'KRNT_TO_BNB');
                setAmountIn('');
                setAmountOut('');
                setMinOut('0');
              }}
              title="تغییر جهت سواپ"
            >
              <Image className={styles.iconiconarrowDown2} width={32} height={32} sizes="100vw" alt="" src="homePage/icon/arrow-down-2.svg" />
            </button>
          </div>
          <div className={styles.pay}>
            <div className={styles.note}>
              <div className={styles.bsc}>Receive (Estimated)</div>
              <div className={styles.available01}>
                Available: {swapDirection === 'KRNT_TO_BNB'
                  ? (address ? bnbBalance : '0') + ' WBNB'
                  : (address ? krntBalance : '0') + ' KRNT'}
              </div>
            </div>
            <div className={styles.inputGroupwDropdown}>
              <div className={styles.dropdown}>
                <Image
                  className={styles.iconbase3}
                  width={24}
                  height={24}
                  sizes="100vw"
                  alt=""
                  src={swapDirection === 'KRNT_TO_BNB' ? 'liquidityPage/icon/ETH.svg' : 'homePage/icon/logo.svg'}
                />
                <span className={styles.label}>{swapDirection === 'KRNT_TO_BNB' ? 'WBNB' : 'KRNT'}</span>
              </div>
              <input
                className={styles.input}
                type="number"
                value={amountOut}
                onChange={(e) => handleAmountOutChange(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>
          <div className={styles.info}>
            <div className={styles.bsc}>{rateText}</div>
            <Image className={styles.iconiconarrowExchangeSwap} width={24} height={24} sizes="100vw" alt="" src="homePage/icon/arrow-exchange-swap.svg" />
          </div>
          <div className={styles.btn5}>
            <button
              className={styles.btn6}
              onClick={performSwap}
              disabled={loading || !address || !amountIn || !amountOut || Number(amountIn) <= 0}
            >
              <b className={styles.bsc}>{loading ? 'Swapping...' : 'Confirm Swap'}</b>
            </button>
            {!address && <div className={styles.enterAnAmount} style={{ color: 'red' }}>First connect your wallet</div>}
            {address && Number(amountIn) > 0 && (
              <div className={styles.enterAnAmount}>
                {quoteLive
                  ? `Pool quote · minimum received ${Number(minOut).toLocaleString(undefined, { maximumFractionDigits: 8 })} ${swapDirection === 'KRNT_TO_BNB' ? 'WBNB' : 'KRNT'} (0.5% slippage tolerance)`
                  : 'Pool quote unavailable — interface estimate shown. Confirm the final amounts in your wallet.'}
              </div>
            )}
            {address && !(Number(amountIn) > 0) && <div className={styles.enterAnAmount}>Enter amounts to swap</div>}
          </div>
        </div>
        <div className={styles.info1}>
          <div className={styles.bsc}>KRNT/WBNB pool · PancakeSwap · BNB Chain</div>
          <div className={styles.number1}>
            {quoteLive ? 'Live pool quote' : 'Pool quote loads when you enter an amount'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;