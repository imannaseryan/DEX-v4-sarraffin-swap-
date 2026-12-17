"use client";

// Header wallet pill + connect sheet — one connect system for every page,
// rebuilt clean (owner order 2026-12-17: «مثل بلاک بازار تمیز بساز»,
// Clean UI + latest iOS kit): an iOS-style sheet (bottom sheet with
// grabber on phones, centered card on desktop) with family tiles and
// grouped wallet rows. Detection drives the options, exactly like
// BlockBazar: wallets detected in this browser connect in place;
// otherwise the sheet offers wallet-app deep links that reopen Sarraff
// inside the wallet's browser and auto-connect (?autoconnect=), plus
// WalletConnect QR when the Reown project id is configured. Every
// "Connect wallet" CTA on the site opens this sheet via
// openWalletSheet() — no CTA calls a wallet stack directly.
import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import homeStyles from '../HomePage/index.module.css';
import styles from './wallet.module.css';
import { EVM_NETWORKS, useWalletState } from './useWalletState';
import type { WalletError, WalletFamily } from './useWalletState';
import { OPEN_WALLET_EVENT, autoconnectUrl } from '@/lib/wallet/openSheet';
import { shortenAddress } from '@/lib/swap/format';
import type { UiLang } from '../Site/prefs';

const COPY = {
  en: {
    connect: 'Connect Wallet',
    connecting: 'Connecting…',
    autoConnecting: 'Connecting to your wallet…',
    title: 'Wallet',
    sub: 'Connect a wallet for each network family. Sarraff never holds your keys — every transaction is signed in your wallet.',
    connectedWallets: 'Connected wallets',
    inHeader: 'In header',
    disconnectAll: 'Disconnect all',
    disconnect: 'Disconnect',
    copy: 'Copy address',
    copied: 'Copied',
    explorer: 'View on explorer',
    via: 'via',
    switchWallet: 'Switch wallet',
    manage: 'Manage',
    switchTo: 'Switch to',
    close: 'Close',
    notConnected: 'Not connected',
    evm: 'EVM networks',
    evmTile: 'EVM',
    evmStdReal: 'WalletConnect',
    evmStdDetected: 'Browser wallet',
    evmStdApps: 'Wallet apps',
    evmHint: 'MetaMask, Trust Wallet and other EVM wallets.',
    detectedGroup: 'Detected in this browser',
    browserWallet: 'Browser wallet',
    walletConnect: 'WalletConnect',
    walletConnectSub: 'QR code & mobile wallets',
    walletConnectSoon: 'QR activates once Sarraff’s Reown project id is configured.',
    openInApp: 'Open in wallet app',
    openInAppSub: 'Opens Sarraff inside the wallet’s browser and connects automatically.',
    openMetaMask: 'MetaMask',
    openTrust: 'Trust Wallet',
    openOkx: 'OKX Wallet',
    openCoinbase: 'Coinbase Wallet',
    openPhantom: 'Phantom',
    openSolflare: 'Solflare',
    openTonkeeper: 'Tonkeeper',
    openTonkeeperSub: 'Open Sarraff in Tonkeeper',
    tonConnectBtn: 'Connect with TON Connect',
    tonConnectSub: 'Tonkeeper, Telegram Wallet & more',
    noEvmTitle: 'No EVM wallet detected in this browser',
    installMetaMask: 'Install MetaMask',
    installTrust: 'Install Trust Wallet',
    ton: 'TON',
    tonTile: 'TON',
    tonStd: 'TON Connect',
    tonHint: 'Tonkeeper, Telegram Wallet and other TON wallets via TON Connect.',
    solana: 'Solana',
    solanaTile: 'Solana',
    solanaStd: 'Phantom · Solflare',
    solanaHint: 'Phantom or Solflare.',
    detected: 'Detected',
    install: 'Install',
    switchNetwork: 'Network',
    switchingNetwork: 'Switching network…',
    unsupported:
      'This wallet is on {network}, which Sarraff swaps don’t support yet. Pick a network above to switch.',
    errRejected: 'The request was rejected in the wallet.',
    errNoWallet: 'No wallet was found for this network in this browser.',
    errSwitchFailed: 'Network switch failed. Approve the switch in your wallet and try again.',
    errGeneric: 'Connection failed. Please try again.',
    tagConnectAria: 'Connect wallet',
    tagManageAria: 'Manage connected wallets',
  },
  fa: {
    connect: 'اتصال کیف پول',
    connecting: 'در حال اتصال…',
    autoConnecting: 'در حال اتصال به والت شما…',
    title: 'کیف پول',
    sub: 'برای هر خانواده شبکه یک کیف پول وصل کنید. صراف کلیدهای شما را نگه نمی‌دارد — هر تراکنش در کیف پول خودتان امضا می‌شود.',
    connectedWallets: 'والت‌های متصل',
    inHeader: 'در هدر',
    disconnectAll: 'قطع همه',
    disconnect: 'قطع اتصال',
    copy: 'کپی آدرس',
    copied: 'کپی شد',
    explorer: 'مشاهده در اکسپلورر',
    via: 'از طریق',
    switchWallet: 'تعویض والت',
    manage: 'مدیریت',
    switchTo: 'تعویض به',
    close: 'بستن',
    notConnected: 'متصل نیست',
    evm: 'شبکه‌های EVM',
    evmTile: 'EVM',
    evmStdReal: 'WalletConnect',
    evmStdDetected: 'والت مرورگر',
    evmStdApps: 'اپلیکیشن والت',
    evmHint: 'متامسک، تراست‌والت و بقیه والت‌های EVM.',
    detectedGroup: 'شناسایی‌شده در این مرورگر',
    browserWallet: 'والت مرورگر',
    walletConnect: 'WalletConnect',
    walletConnectSub: 'کد QR و والت‌های موبایل',
    walletConnectSoon: 'اتصال با QR وقتی فعال می‌شود که شناسه پروژه Reown صراف تنظیم شود.',
    openInApp: 'باز کردن در اپلیکیشن والت',
    openInAppSub: 'صراف داخل مرورگر والت باز می‌شود و اتصال خودکار انجام می‌شود.',
    openMetaMask: 'متامسک',
    openTrust: 'تراست‌والت',
    openOkx: 'OKX Wallet',
    openCoinbase: 'Coinbase Wallet',
    openPhantom: 'Phantom',
    openSolflare: 'Solflare',
    openTonkeeper: 'Tonkeeper',
    openTonkeeperSub: 'باز کردن صراف در تون‌کیپر',
    tonConnectBtn: 'اتصال با TON Connect',
    tonConnectSub: 'تون‌کیپر، والت تلگرام و بقیه',
    noEvmTitle: 'والت EVM در این مرورگر شناسایی نشد',
    installMetaMask: 'نصب متامسک',
    installTrust: 'نصب تراست‌والت',
    ton: 'تون (TON)',
    tonTile: 'تون',
    tonStd: 'TON Connect',
    tonHint: 'تون‌کیپر، والت تلگرام و بقیه والت‌های TON با TON Connect.',
    solana: 'سولانا',
    solanaTile: 'سولانا',
    solanaStd: 'Phantom · Solflare',
    solanaHint: 'فانتوم یا سول‌فلر.',
    detected: 'شناسایی شد',
    install: 'نصب',
    switchNetwork: 'شبکه',
    switchingNetwork: 'در حال تعویض شبکه…',
    unsupported:
      'این والت روی شبکه {network} است که سواپ‌های صراف هنوز پشتیبانی نمی‌کنند. برای تعویض، یک شبکه از بالا انتخاب کنید.',
    errRejected: 'درخواست در والت رد شد.',
    errNoWallet: 'والتی برای این شبکه در این مرورگر پیدا نشد.',
    errSwitchFailed: 'تعویض شبکه انجام نشد. تعویض را در والت تأیید و دوباره تلاش کنید.',
    errGeneric: 'اتصال انجام نشد. دوباره تلاش کنید.',
    tagConnectAria: 'اتصال کیف پول',
    tagManageAria: 'مدیریت والت‌های متصل',
  },
  ru: {
    connect: 'Подключить кошелёк',
    connecting: 'Подключение…',
    autoConnecting: 'Подключение к вашему кошельку…',
    title: 'Кошелёк',
    sub: 'Подключите кошелёк для каждого семейства сетей. Sarraff никогда не хранит ваши ключи — каждая транзакция подписывается в вашем кошельке.',
    connectedWallets: 'Подключённые кошельки',
    inHeader: 'В шапке',
    disconnectAll: 'Отключить все',
    disconnect: 'Отключить',
    copy: 'Скопировать адрес',
    copied: 'Скопировано',
    explorer: 'Посмотреть в обозревателе',
    via: 'через',
    switchWallet: 'Сменить кошелёк',
    manage: 'Управление',
    switchTo: 'Переключиться на',
    close: 'Закрыть',
    notConnected: 'Не подключён',
    evm: 'Сети EVM',
    evmTile: 'EVM',
    evmStdReal: 'WalletConnect',
    evmStdDetected: 'Кошелёк браузера',
    evmStdApps: 'Приложения кошельков',
    evmHint: 'MetaMask, Trust Wallet и другие кошельки EVM.',
    detectedGroup: 'Обнаружено в этом браузере',
    browserWallet: 'Кошелёк браузера',
    walletConnect: 'WalletConnect',
    walletConnectSub: 'QR-код и мобильные кошельки',
    walletConnectSoon: 'QR активируется после настройки Reown project id у Sarraff.',
    openInApp: 'Открыть в приложении кошелька',
    openInAppSub: 'Sarraff откроется в браузере кошелька и подключится автоматически.',
    openMetaMask: 'MetaMask',
    openTrust: 'Trust Wallet',
    openOkx: 'OKX Wallet',
    openCoinbase: 'Coinbase Wallet',
    openPhantom: 'Phantom',
    openSolflare: 'Solflare',
    openTonkeeper: 'Tonkeeper',
    openTonkeeperSub: 'Открыть Sarraff в Tonkeeper',
    tonConnectBtn: 'Подключить через TON Connect',
    tonConnectSub: 'Tonkeeper, Telegram Wallet и другие',
    noEvmTitle: 'Кошелёк EVM в этом браузере не обнаружен',
    installMetaMask: 'Установить MetaMask',
    installTrust: 'Установить Trust Wallet',
    ton: 'TON',
    tonTile: 'TON',
    tonStd: 'TON Connect',
    tonHint: 'Tonkeeper, Telegram Wallet и другие кошельки TON через TON Connect.',
    solana: 'Solana',
    solanaTile: 'Solana',
    solanaStd: 'Phantom · Solflare',
    solanaHint: 'Phantom или Solflare.',
    detected: 'Обнаружен',
    install: 'Установить',
    switchNetwork: 'Сеть',
    switchingNetwork: 'Смена сети…',
    unsupported:
      'Этот кошелёк находится в сети {network}, которую обмены Sarraff пока не поддерживают. Выберите сеть выше, чтобы переключиться.',
    errRejected: 'Запрос был отклонён в кошельке.',
    errNoWallet: 'Кошелёк для этой сети в этом браузере не найден.',
    errSwitchFailed: 'Смена сети не удалась. Подтвердите смену в кошельке и попробуйте снова.',
    errGeneric: 'Подключение не удалось. Попробуйте снова.',
    tagConnectAria: 'Подключить кошелёк',
    tagManageAria: 'Управление подключёнными кошельками',
  },
} as const;

type Copy = { [K in keyof (typeof COPY)['en']]: string };

// BlockBazar chain colors, mapped to Sarraff's three families.
const FAMILY_COLOR: Record<WalletFamily, string> = {
  evm: '#f0b90b',
  ton: '#38b6e8',
  solana: '#9945ff',
};

function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="12" height="12" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <path d="M15 3h6v6" />
      <path d="M10 14L21 3" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg className={styles.chev} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

function QrIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4 4h6v6H4zM6 6v2h2V6zM14 4h6v6h-6zm2 2v2h2V6zM4 14h6v6H4zm2 2v2h2v-2zM14 14h3v3h-3zM19 14h1v1h-1zM14 19h1v1h-1zM17 17h3v3h-3z" />
    </svg>
  );
}

/** Family glyphs (simple SF-style marks) for the tiles. */
function FamilyGlyph({ family }: { family: WalletFamily }) {
  if (family === 'evm') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2l7 9.5-7 4-7-4zM12 17l7-4-7 9-7-9z" opacity="0.95" />
      </svg>
    );
  }
  if (family === 'ton') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M21.9 3.1L3.4 10.2c-.9.4-.9 1.7 0 2.1l4.6 1.4 1.8 5.6c.3.8 1.3 1 2 .4l2.4-2.3 4.2 3c.7.5 1.7.1 1.9-.7l2.3-15.3c.2-1-.7-1.7-1.7-1.3zM9.5 13L5 11.6l13.7-5.3L9.5 13zm1.4 4.9l-1.2-3.6 8.9-6.9-7.7 10.5z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6 5h13l-3 3H3zM6 10.5h13l-3 3H3zM6 16h13l-3 3H3z" />
    </svg>
  );
}

/** iOS-style rounded-square brand tile (letter mark in brand color). */
function BrandTile({ bg, fg = '#fff', mark, small }: { bg: string; fg?: string; mark: string; small?: boolean }) {
  return (
    <span className={styles.brandTile} style={{ background: bg, color: fg, fontSize: small ? 9.5 : 15 }} aria-hidden="true">
      {mark}
    </span>
  );
}

export default function WalletTag({ lang }: { lang: UiLang }) {
  const w = useWalletState();
  const c: Copy = COPY[lang];
  const [open, setOpen] = useState(false);
  const [activeFamily, setActiveFamily] = useState<WalletFamily>('evm');
  const [copied, setCopied] = useState<string | null>(null);
  const [autoFamily, setAutoFamily] = useState<WalletFamily | null>(null);
  const tagBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const copyTimer = useRef<number | undefined>(undefined);
  const autoTried = useRef(false);

  const connected = !!w.displayAddress;
  const anyConnecting = w.evm.connecting || w.ton.connecting || w.solana.connecting;
  const evmUnsupportedShown = w.effectiveFamily === 'evm' && w.evm.unsupported;

  // The display-family follow effect below must not stomp an explicit
  // family request (e.g. the mint page's Solana CTA opening the sheet):
  // remember the display family at open time and only follow *changes*.
  const prevDisplayFamily = useRef<WalletFamily>('evm');

  const openSheet = useCallback(
    (family?: WalletFamily) => {
      w.evm.clearError();
      w.ton.clearError();
      w.solana.clearError();
      w.evm.refreshDetected();
      w.solana.refreshDetected();
      prevDisplayFamily.current = w.displayFamily;
      setActiveFamily(family ?? w.effectiveFamily);
      setOpen(true);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [w.effectiveFamily, w.displayFamily],
  );

  const closeModal = useCallback(() => {
    setOpen(false);
    setAutoFamily(null);
    tagBtnRef.current?.focus();
  }, []);

  // Every connect CTA on the site opens this sheet (openWalletSheet).
  useEffect(() => {
    const onOpen = (ev: Event) => {
      const family = (ev as CustomEvent<{ family?: WalletFamily }>).detail?.family;
      openSheet(family);
    };
    window.addEventListener(OPEN_WALLET_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_WALLET_EVENT, onOpen);
  }, [openSheet]);

  // Deep-link return: ?autoconnect=<family> (set by the sheet's wallet-app
  // links) reopens the sheet and connects as soon as the wallet's
  // provider is detected. The param is stripped immediately.
  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search);
      const ac = q.get('autoconnect');
      if (ac === 'evm' || ac === 'ton' || ac === 'solana') {
        q.delete('autoconnect');
        const qs = q.toString();
        window.history.replaceState(null, '', window.location.pathname + (qs ? `?${qs}` : '') + window.location.hash);
        setAutoFamily(ac);
        openSheet(ac);
      }
    } catch {
      /* URL unavailable */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!autoFamily || autoTried.current) return;
    let alive = true;
    const started = Date.now();
    const tick = () => {
      if (!alive || autoTried.current) return;
      w.evm.refreshDetected();
      w.solana.refreshDetected();
      if (autoFamily === 'evm' && w.evm.connectors.length > 0 && !w.evm.connected) {
        autoTried.current = true;
        w.evm.connectWithConnector(w.evm.connectors[0].id);
        return;
      }
      if (autoFamily === 'solana' && !w.solana.connected) {
        if (w.solana.detected.phantom || w.solana.detected.solflare) {
          autoTried.current = true;
          w.solana.connect(w.solana.detected.phantom ? 'phantom' : 'solflare');
          return;
        }
      }
      if (autoFamily === 'ton' && !w.ton.connected) {
        autoTried.current = true;
        w.ton.connect();
        return;
      }
      if (Date.now() - started < 6000) window.setTimeout(tick, 400);
    };
    tick();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoFamily, w.evm.connectors, w.solana.detected, w.evm.connected, w.solana.connected, w.ton.connected]);

  // Autoconnect success: close the sheet so the user lands on the page
  // they came back to, wallet connected.
  useEffect(() => {
    if (!autoFamily) return;
    const done =
      (autoFamily === 'evm' && w.evm.connected) ||
      (autoFamily === 'ton' && w.ton.connected) ||
      (autoFamily === 'solana' && w.solana.connected);
    if (done) {
      const t = window.setTimeout(closeModal, 500);
      return () => window.clearTimeout(t);
    }
  }, [autoFamily, w.evm.connected, w.ton.connected, w.solana.connected, closeModal]);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') closeModal();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, closeModal]);

  // A fresh connection (display family changes while open) moves the
  // detail view to that family — but opening the sheet never does.
  useEffect(() => {
    if (open && w.displayFamily !== prevDisplayFamily.current) {
      setActiveFamily(w.displayFamily);
    }
    prevDisplayFamily.current = w.displayFamily;
  }, [open, w.displayFamily]);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  const copyAddress = (addr: string) => {
    const done = () => {
      setCopied(addr);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(null), 1600);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(addr).then(done).catch(() => undefined);
    }
  };

  const errText = (err: WalletError | null): string | null => {
    if (!err) return null;
    if (err.code === 'rejected') return c.errRejected;
    if (err.code === 'no-wallet') return c.errNoWallet;
    if (err.code === 'switch-failed') return c.errSwitchFailed;
    return err.detail ? `${c.errGeneric} (${err.detail})` : c.errGeneric;
  };

  const selectFamily = (f: WalletFamily) => {
    setActiveFamily(f);
    const isConnected = f === 'evm' ? w.evm.connected : f === 'ton' ? w.ton.connected : w.solana.connected;
    if (isConnected) w.setDisplayFamily(f);
  };

  const disconnectFamily = (f: WalletFamily) => {
    if (f === 'evm') w.evm.disconnect();
    else if (f === 'ton') w.ton.disconnect();
    else w.solana.disconnect();
  };

  const familyName = (f: WalletFamily) => (f === 'evm' ? c.evm : f === 'ton' ? c.ton : c.solana);
  const tileName = (f: WalletFamily) => (f === 'evm' ? c.evmTile : f === 'ton' ? c.tonTile : c.solanaTile);
  const tileStd = (f: WalletFamily) =>
    f === 'evm'
      ? w.evm.hasWalletConnect
        ? c.evmStdReal
        : w.evm.connectors.length > 0
          ? c.evmStdDetected
          : c.evmStdApps
      : f === 'ton'
        ? c.tonStd
        : c.solanaStd;
  const familyAddress = (f: WalletFamily) =>
    f === 'evm' ? w.evm.address : f === 'ton' ? w.ton.address : w.solana.address;

  // Wallet-app deep links: reopen this page inside the wallet browser
  // with ?autoconnect= so the sheet connects on arrival.
  const deepLinks = (() => {
    if (typeof window === 'undefined') return null;
    const evmUrl = autoconnectUrl('evm');
    const solUrl = autoconnectUrl('solana');
    const tonUrl = autoconnectUrl('ton');
    const u = new URL(evmUrl);
    const origin = window.location.origin;
    return {
      metamask: `https://metamask.app.link/dapp/${u.host}${u.pathname}?autoconnect=evm`,
      trust: `https://link.trustwallet.com/open_url?coin_id=60&url=${encodeURIComponent(evmUrl)}`,
      okx: `https://www.okx.com/download?deeplink=${encodeURIComponent(`okx://wallet/dapp/url?dappUrl=${encodeURIComponent(evmUrl)}`)}`,
      coinbase: `https://go.cb-w.com/dapp?cb_url=${encodeURIComponent(evmUrl)}`,
      phantom: `https://phantom.app/ul/browse/${encodeURIComponent(solUrl)}?ref=${encodeURIComponent(origin)}`,
      solflare: `https://solflare.com/ul/v1/browse/${encodeURIComponent(solUrl)}?ref=${encodeURIComponent(origin)}`,
      tonkeeper: `https://app.tonkeeper.com/dapp/${encodeURIComponent(tonUrl)}`,
    };
  })();

  const addrActions = (addr: string, explorerUrl: string | null) => (
    <>
      <button
        type="button"
        className={styles.iconBtn}
        onClick={() => copyAddress(addr)}
        aria-label={copied === addr ? c.copied : c.copy}
        title={copied === addr ? c.copied : c.copy}
      >
        {copied === addr ? <CheckIcon /> : <CopyIcon />}
      </button>
      {explorerUrl && (
        <a
          className={styles.iconBtn}
          href={explorerUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={c.explorer}
          title={c.explorer}
        >
          <ExternalIcon />
        </a>
      )}
    </>
  );

  const errorBox = (err: WalletError | null) => {
    const text = errText(err);
    return text ? (
      <div className={styles.errBox} role="alert">
        {text}
      </div>
    ) : null;
  };

  const groupLabel = (text: string) => <div className={styles.groupLabel}>{text}</div>;

  return (
    <>
      <div className={homeStyles.address}>
        <button
          type="button"
          className={`${homeStyles.eth} ${styles.netButton}`}
          onClick={() => openSheet()}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={connected ? c.tagManageAria : c.tagConnectAria}
        >
          <span
            className={`${homeStyles.iconcolorDot} ${
              evmUnsupportedShown ? styles.dotWarn : connected ? '' : anyConnecting ? styles.dotPulse : styles.dotOff
            }`}
          >
            <Image className={homeStyles.vectorIcon} width={6} height={6} sizes="100vw" alt="" src="/homePage/icon/vector.svg" />
          </span>
          <span className={homeStyles.bsc}>{w.displayNetwork ?? c.title}</span>
        </button>
        <button
          ref={tagBtnRef}
          type="button"
          className={`${homeStyles.tag} ${styles.tagButton}`}
          onClick={() => openSheet()}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={
            connected
              ? `${c.tagManageAria}: ${w.displayNetwork ?? ''} ${shortenAddress(w.displayAddress as string)}`
              : c.tagConnectAria
          }
        >
          {connected ? (
            <span className={homeStyles.title} dir="ltr">
              {shortenAddress(w.displayAddress as string)}
              {w.connectedCount > 1 && <span className={styles.tagCount}>+{w.connectedCount - 1}</span>}
            </span>
          ) : (
            <span className={homeStyles.title}>{anyConnecting ? c.connecting : c.connect}</span>
          )}
        </button>
      </div>

      {open && (
        <div className={styles.overlay} role="presentation" onClick={closeModal}>
          <div
            className={styles.panel}
            role="dialog"
            aria-modal="true"
            aria-label={c.title}
            onClick={(ev) => ev.stopPropagation()}
          >
            <div className={styles.grabber} aria-hidden="true" />
            <div className={styles.panelHead}>
              <div className={styles.panelTitle}>{c.title}</div>
              <button ref={closeBtnRef} type="button" className={styles.closeBtn} onClick={closeModal} aria-label={c.close}>
                ✕
              </button>
            </div>
            <p className={styles.panelSub}>{c.sub}</p>

            {autoFamily && !connected && (
              <div className={styles.autoLine} role="status">
                <span className={styles.spinner} aria-hidden="true" />
                {c.autoConnecting}
              </div>
            )}

            {w.anyConnected && (
              <section className={styles.summary} aria-label={c.connectedWallets}>
                <div className={styles.summaryHead}>
                  <h3 className={styles.summaryTitle}>{c.connectedWallets}</h3>
                  {w.connectedCount > 1 && (
                    <button type="button" className={styles.disconnectAllBtn} onClick={w.disconnectAll}>
                      {c.disconnectAll}
                    </button>
                  )}
                </div>
                <ul className={styles.sumList}>
                  {w.connectedList.map((item) => (
                    <li
                      key={item.family}
                      className={`${styles.sumRow} ${activeFamily === item.family ? styles.sumRowActive : ''}`}
                    >
                      <button
                        type="button"
                        className={styles.sumMain}
                        onClick={() => selectFamily(item.family)}
                        aria-pressed={w.effectiveFamily === item.family}
                        title={item.address}
                      >
                        <span className={styles.sumChip} style={{ background: FAMILY_COLOR[item.family] }}>
                          {item.networkLabel}
                        </span>
                        <span className={styles.sumAddr} dir="ltr">
                          {item.address}
                        </span>
                        {w.effectiveFamily === item.family && <span className={styles.shownBadge}>{c.inHeader}</span>}
                      </button>
                      {addrActions(item.address, item.explorerUrl)}
                      <button
                        type="button"
                        className={styles.discBtn}
                        onClick={() => disconnectFamily(item.family)}
                        aria-label={`${c.disconnect}: ${familyName(item.family)}`}
                      >
                        {c.disconnect}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <div className={styles.tiles} role="group" aria-label={c.title}>
              {(['evm', 'ton', 'solana'] as WalletFamily[]).map((f) => {
                const addr = familyAddress(f);
                return (
                  <button
                    key={f}
                    type="button"
                    className={`${styles.tile} ${activeFamily === f ? styles.tileSel : ''}`}
                    onClick={() => selectFamily(f)}
                    aria-pressed={activeFamily === f}
                  >
                    <span className={styles.tileGlyph} style={{ background: FAMILY_COLOR[f] }}>
                      <FamilyGlyph family={f} />
                    </span>
                    <span className={styles.tileName}>{tileName(f)}</span>
                    <span className={styles.tileStd}>{tileStd(f)}</span>
                    <span className={addr ? styles.tileAddr : styles.tileOff} dir={addr ? 'ltr' : undefined}>
                      {addr ? shortenAddress(addr) : c.notConnected}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* ---- EVM detail ---- */}
            {activeFamily === 'evm' && (
              <div className={styles.detail}>
                <div className={styles.detailHead}>
                  <span className={`${styles.familyDot} ${w.evm.connected ? styles.familyDotOn : ''}`} />
                  <span className={styles.detailName}>{c.evm}</span>
                </div>
                <p className={styles.hint}>{c.evmHint}</p>
                {w.evm.connected && w.evm.address ? (
                  <>
                    <div className={styles.addrBox}>
                      <span className={styles.addrFull} dir="ltr">
                        {w.evm.address}
                      </span>
                      {addrActions(w.evm.address, w.evm.explorerUrl)}
                    </div>
                    {w.evm.connectorName && (
                      <div className={styles.viaLine}>
                        {c.via} <span dir="ltr">{w.evm.connectorName}</span>
                      </div>
                    )}
                    <div className={styles.netLabel}>{c.switchNetwork}</div>
                    <div className={styles.netChips}>
                      {EVM_NETWORKS.map((n) => (
                        <button
                          key={n.key}
                          type="button"
                          className={`${styles.netChip} ${w.evm.chainId === n.chainId ? styles.netChipActive : ''} ${
                            w.evm.switchingTo === n.chainId ? styles.netChipBusy : ''
                          }`}
                          disabled={w.evm.switching || w.evm.chainId === n.chainId}
                          onClick={() => w.evm.switchNetwork(n.chainId)}
                          aria-pressed={w.evm.chainId === n.chainId}
                          aria-label={`${c.switchNetwork}: ${n.name}`}
                          title={n.name}
                        >
                          {n.shortName}
                        </button>
                      ))}
                    </div>
                    {w.evm.switching && <div className={styles.switchingLine}>{c.switchingNetwork}</div>}
                    {w.evm.unsupported && w.evm.networkFullName && (
                      <div className={styles.warnBox} role="alert">
                        {c.unsupported.split('{network}')[0]}
                        <span dir="ltr">{w.evm.networkFullName}</span>
                        {c.unsupported.split('{network}')[1]}
                      </div>
                    )}
                    <div className={styles.btnRow}>
                      <button
                        type="button"
                        className={styles.ghostBtn}
                        onClick={() => (w.evm.hasWalletConnect ? w.evm.connect() : w.evm.disconnect())}
                      >
                        {c.switchWallet}
                      </button>
                      <button type="button" className={styles.discBtnLarge} onClick={w.evm.disconnect}>
                        {c.disconnect}
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    {w.evm.connectors.length > 0 && (
                      <>
                        {groupLabel(c.detectedGroup)}
                        <div className={styles.group}>
                          {w.evm.connectors.map((conn) => (
                            <button
                              key={conn.id}
                              type="button"
                              className={styles.row}
                              disabled={w.evm.connecting}
                              onClick={() => w.evm.connectWithConnector(conn.id)}
                            >
                              {conn.icon ? (
                                // EIP-6963 wallet icons are data URIs from the wallet itself.
                                // eslint-disable-next-line @next/next/no-img-element
                                <img className={styles.rowIconImg} src={conn.icon} alt="" width={36} height={36} />
                              ) : (
                                <BrandTile bg="#f0b90b" fg="#14151d" mark="Ξ" />
                              )}
                              <span className={styles.rowMain}>
                                <span className={styles.rowTitle} dir="ltr">
                                  {conn.name === 'Browser wallet' ? c.browserWallet : conn.name}
                                </span>
                                <span className={styles.rowSub}>{c.detected}</span>
                              </span>
                              <span className={styles.rowCta}>{w.evm.connecting ? c.connecting : c.connect}</span>
                              <ChevronIcon />
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                    {groupLabel(c.walletConnect)}
                    <div className={styles.group}>
                      {w.evm.hasWalletConnect ? (
                        <button type="button" className={styles.row} disabled={w.evm.connecting} onClick={w.evm.connect}>
                          <span className={styles.brandTile} style={{ background: '#3b99fc', color: '#fff' }} aria-hidden="true">
                            <QrIcon />
                          </span>
                          <span className={styles.rowMain}>
                            <span className={styles.rowTitle} dir="ltr">
                              {c.walletConnect}
                            </span>
                            <span className={styles.rowSub}>{c.walletConnectSub}</span>
                          </span>
                          <span className={styles.rowCta}>{w.evm.connecting ? c.connecting : c.connect}</span>
                          <ChevronIcon />
                        </button>
                      ) : (
                        <div className={`${styles.row} ${styles.rowDisabled}`} aria-disabled="true">
                          <span className={styles.brandTile} style={{ background: '#3b99fc', color: '#fff' }} aria-hidden="true">
                            <QrIcon />
                          </span>
                          <span className={styles.rowMain}>
                            <span className={styles.rowTitle} dir="ltr">
                              {c.walletConnect}
                            </span>
                            <span className={styles.rowSub}>{c.walletConnectSoon}</span>
                          </span>
                        </div>
                      )}
                    </div>

                    {!w.evm.hasInjectedProvider && deepLinks && (
                      <>
                        {groupLabel(c.openInApp)}
                        <p className={styles.groupHint}>{c.openInAppSub}</p>
                        <div className={styles.group}>
                          <a className={styles.row} href={deepLinks.metamask}>
                            <BrandTile bg="#f6851b" mark="M" />
                            <span className={styles.rowMain}>
                              <span className={styles.rowTitle}>{c.openMetaMask}</span>
                            </span>
                            <span className={styles.rowExt}>
                              <ExternalIcon />
                            </span>
                          </a>
                          <a className={styles.row} href={deepLinks.trust}>
                            <BrandTile bg="#3375bb" mark="T" />
                            <span className={styles.rowMain}>
                              <span className={styles.rowTitle}>{c.openTrust}</span>
                            </span>
                            <span className={styles.rowExt}>
                              <ExternalIcon />
                            </span>
                          </a>
                          <a className={styles.row} href={deepLinks.okx}>
                            <BrandTile bg="#0b0b0f" mark="OKX" small />
                            <span className={styles.rowMain}>
                              <span className={styles.rowTitle}>{c.openOkx}</span>
                            </span>
                            <span className={styles.rowExt}>
                              <ExternalIcon />
                            </span>
                          </a>
                          <a className={styles.row} href={deepLinks.coinbase}>
                            <BrandTile bg="#0052ff" mark="C" />
                            <span className={styles.rowMain}>
                              <span className={styles.rowTitle}>{c.openCoinbase}</span>
                            </span>
                            <span className={styles.rowExt}>
                              <ExternalIcon />
                            </span>
                          </a>
                        </div>
                        <div className={styles.installRow}>
                          <a className={styles.textLink} href="https://metamask.io/download/" target="_blank" rel="noreferrer">
                            {c.installMetaMask}
                          </a>
                          <a className={styles.textLink} href="https://trustwallet.com/download" target="_blank" rel="noreferrer">
                            {c.installTrust}
                          </a>
                        </div>
                      </>
                    )}
                  </>
                )}
                {errorBox(w.evm.error)}
              </div>
            )}

            {/* ---- TON detail ---- */}
            {activeFamily === 'ton' && (
              <div className={styles.detail}>
                <div className={styles.detailHead}>
                  <span className={`${styles.familyDot} ${w.ton.connected ? styles.familyDotOn : ''}`} />
                  <span className={styles.detailName}>{c.ton}</span>
                </div>
                <p className={styles.hint}>{c.tonHint}</p>
                {w.ton.connected && w.ton.address ? (
                  <>
                    <div className={styles.addrBox}>
                      <span className={styles.addrFull} dir="ltr">
                        {w.ton.address}
                      </span>
                      {addrActions(w.ton.address, w.ton.explorerUrl)}
                    </div>
                    {w.ton.appName && (
                      <div className={styles.viaLine}>
                        {c.via} <span dir="ltr">{w.ton.appName}</span>
                      </div>
                    )}
                    <div className={styles.btnRow}>
                      <button type="button" className={styles.ghostBtn} onClick={w.ton.connect}>
                        {c.manage}
                      </button>
                      <button type="button" className={styles.discBtnLarge} onClick={w.ton.disconnect}>
                        {c.disconnect}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className={styles.group}>
                    <button type="button" className={styles.row} disabled={w.ton.connecting} onClick={w.ton.connect}>
                      <span className={styles.brandTile} style={{ background: '#0098ea', color: '#fff' }} aria-hidden="true">
                        <FamilyGlyph family="ton" />
                      </span>
                      <span className={styles.rowMain}>
                        <span className={styles.rowTitle}>{c.tonConnectBtn}</span>
                        <span className={styles.rowSub}>{c.tonConnectSub}</span>
                      </span>
                      <span className={styles.rowCta}>{w.ton.connecting ? c.connecting : c.connect}</span>
                      <ChevronIcon />
                    </button>
                    {deepLinks && (
                      <a className={styles.row} href={deepLinks.tonkeeper}>
                        <span className={styles.brandTile} style={{ background: '#0098ea', color: '#fff' }} aria-hidden="true">
                          <FamilyGlyph family="ton" />
                        </span>
                        <span className={styles.rowMain}>
                          <span className={styles.rowTitle} dir="ltr">
                            {c.openTonkeeper}
                          </span>
                          <span className={styles.rowSub}>{c.openTonkeeperSub}</span>
                        </span>
                        <span className={styles.rowExt}>
                          <ExternalIcon />
                        </span>
                      </a>
                    )}
                  </div>
                )}
                {errorBox(w.ton.error)}
              </div>
            )}

            {/* ---- Solana detail ---- */}
            {activeFamily === 'solana' && (
              <div className={styles.detail}>
                <div className={styles.detailHead}>
                  <span className={`${styles.familyDot} ${w.solana.connected ? styles.familyDotOn : ''}`} />
                  <span className={styles.detailName}>{c.solana}</span>
                </div>
                <p className={styles.hint}>{c.solanaHint}</p>
                {w.solana.connected && w.solana.address ? (
                  <>
                    <div className={styles.addrBox}>
                      <span className={styles.addrFull} dir="ltr">
                        {w.solana.address}
                      </span>
                      {addrActions(w.solana.address, w.solana.explorerUrl)}
                    </div>
                    {w.solana.kind && (
                      <div className={styles.viaLine}>
                        {c.via} <span dir="ltr">{w.solana.kind === 'phantom' ? 'Phantom' : 'Solflare'}</span>
                      </div>
                    )}
                    <div className={styles.btnRow}>
                      <button
                        type="button"
                        className={styles.ghostBtn}
                        disabled={w.solana.connecting}
                        onClick={() => w.solana.connect(w.solana.kind === 'phantom' ? 'solflare' : 'phantom')}
                      >
                        {c.switchTo} <span dir="ltr">{w.solana.kind === 'phantom' ? 'Solflare' : 'Phantom'}</span>
                      </button>
                      <button type="button" className={styles.discBtnLarge} onClick={w.solana.disconnect}>
                        {c.disconnect}
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    {(w.solana.detected.phantom || w.solana.detected.solflare) && (
                      <>
                        {groupLabel(c.detectedGroup)}
                        <div className={styles.group}>
                          {w.solana.detected.phantom && (
                            <button type="button" className={styles.row} disabled={w.solana.connecting} onClick={() => w.solana.connect('phantom')}>
                              <BrandTile bg="#ab9ff2" fg="#1b1b2f" mark="P" />
                              <span className={styles.rowMain}>
                                <span className={styles.rowTitle} dir="ltr">
                                  Phantom
                                </span>
                                <span className={styles.rowSub}>{c.detected}</span>
                              </span>
                              <span className={styles.rowCta}>{w.solana.connecting ? c.connecting : c.connect}</span>
                              <ChevronIcon />
                            </button>
                          )}
                          {w.solana.detected.solflare && (
                            <button type="button" className={styles.row} disabled={w.solana.connecting} onClick={() => w.solana.connect('solflare')}>
                              <BrandTile bg="#f59e0b" mark="S" />
                              <span className={styles.rowMain}>
                                <span className={styles.rowTitle} dir="ltr">
                                  Solflare
                                </span>
                                <span className={styles.rowSub}>{c.detected}</span>
                              </span>
                              <span className={styles.rowCta}>{w.solana.connecting ? c.connecting : c.connect}</span>
                              <ChevronIcon />
                            </button>
                          )}
                        </div>
                      </>
                    )}
                    {deepLinks && (
                      <>
                        {groupLabel(c.openInApp)}
                        <p className={styles.groupHint}>{c.openInAppSub}</p>
                        <div className={styles.group}>
                          <a className={styles.row} href={deepLinks.phantom}>
                            <BrandTile bg="#ab9ff2" fg="#1b1b2f" mark="P" />
                            <span className={styles.rowMain}>
                              <span className={styles.rowTitle}>{c.openPhantom}</span>
                            </span>
                            <span className={styles.rowExt}>
                              <ExternalIcon />
                            </span>
                          </a>
                          <a className={styles.row} href={deepLinks.solflare}>
                            <BrandTile bg="#f59e0b" mark="S" />
                            <span className={styles.rowMain}>
                              <span className={styles.rowTitle}>{c.openSolflare}</span>
                            </span>
                            <span className={styles.rowExt}>
                              <ExternalIcon />
                            </span>
                          </a>
                        </div>
                        <div className={styles.installRow}>
                          <a className={styles.textLink} href="https://phantom.app" target="_blank" rel="noreferrer">
                            {c.install} Phantom
                          </a>
                          <a className={styles.textLink} href="https://solflare.com" target="_blank" rel="noreferrer">
                            {c.install} Solflare
                          </a>
                        </div>
                      </>
                    )}
                  </>
                )}
                {errorBox(w.solana.error)}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
