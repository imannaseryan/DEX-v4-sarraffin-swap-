"use client";

// Header wallet tag + connect modal — one connect system for every page,
// following BlockBazar's pattern: a header pill showing network + address,
// opening a modal with a 3-step guide (family → network → connect), a
// connected-wallets summary, family tiles, and per-family connect flows
// (Reown/WalletConnect or injected wallets for EVM, TON Connect for TON,
// Phantom/Solflare for Solana). Several families can stay connected at
// once; tapping a connected family in the summary makes it the header
// tag's display family.
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import homeStyles from '../HomePage/index.module.css';
import styles from './wallet.module.css';
import { EVM_NETWORKS, useWalletState } from './useWalletState';
import type { WalletError, WalletFamily } from './useWalletState';
import { shortenAddress } from '@/lib/swap/format';
import type { UiLang } from '../Site/prefs';

const COPY = {
  en: {
    connect: 'Connect Wallet',
    connecting: 'Connecting…',
    title: 'Wallet',
    sub: 'Connect a wallet for each network family. Sarraff never holds your keys — every transaction is signed in your wallet.',
    stepFamily: 'Family',
    stepNetwork: 'Network',
    stepConnect: 'Connect',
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
    evm: 'EVM networks',
    evmTile: 'EVM',
    evmStdReal: 'WalletConnect',
    evmStdInjected: 'Browser extension',
    evmInjectedName: 'Browser extension wallet',
    evmHint: 'MetaMask, Trust Wallet and other EVM wallets.',
    evmHintReal: 'WalletConnect QR, browser extensions, or email & social login.',
    placeholderNote:
      'Browser-extension wallets connect here. Mobile WalletConnect (QR) activates once Sarraff’s Reown project id is configured.',
    noEvmTitle: 'No EVM wallet found in this browser',
    noEvmBody: 'Install a wallet extension, or open Sarraff inside your wallet app.',
    installMetaMask: 'Install MetaMask',
    installTrust: 'Install Trust Wallet',
    openMetaMask: 'Open in MetaMask',
    openTrust: 'Open in Trust Wallet',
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
    title: 'کیف پول',
    sub: 'برای هر خانواده شبکه یک کیف پول وصل کنید. صراف کلیدهای شما را نگه نمی‌دارد — هر تراکنش در کیف پول خودتان امضا می‌شود.',
    stepFamily: 'خانواده',
    stepNetwork: 'شبکه',
    stepConnect: 'اتصال',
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
    evm: 'شبکه‌های EVM',
    evmTile: 'EVM',
    evmStdReal: 'WalletConnect',
    evmStdInjected: 'افزونه مرورگر',
    evmInjectedName: 'کیف پول افزونه مرورگر',
    evmHint: 'متامسک، تراست‌والت و بقیه والت‌های EVM.',
    evmHintReal: 'کد QR والت‌کانکت، افزونه‌های مرورگر، یا ورود با ایمیل و شبکه‌های اجتماعی.',
    placeholderNote:
      'والت‌های افزونه مرورگر همین‌جا وصل می‌شوند. اتصال موبایل با QR وقتی فعال می‌شود که شناسه پروژه Reown صراف تنظیم شود.',
    noEvmTitle: 'والت EVM در این مرورگر پیدا نشد',
    noEvmBody: 'یک افزونه والت نصب کنید، یا صراف را داخل اپلیکیشن والت خودتان باز کنید.',
    installMetaMask: 'نصب متامسک',
    installTrust: 'نصب تراست‌والت',
    openMetaMask: 'باز کردن در متامسک',
    openTrust: 'باز کردن در تراست‌والت',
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
    title: 'Кошелёк',
    sub: 'Подключите кошелёк для каждого семейства сетей. Sarraff никогда не хранит ваши ключи — каждая транзакция подписывается в вашем кошельке.',
    stepFamily: 'Семейство',
    stepNetwork: 'Сеть',
    stepConnect: 'Подключение',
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
    evm: 'Сети EVM',
    evmTile: 'EVM',
    evmStdReal: 'WalletConnect',
    evmStdInjected: 'Расширение браузера',
    evmInjectedName: 'Кошелёк-расширение браузера',
    evmHint: 'MetaMask, Trust Wallet и другие кошельки EVM.',
    evmHintReal: 'QR WalletConnect, расширения браузера или вход по email и соцсети.',
    placeholderNote:
      'Кошельки-расширения браузера подключаются здесь. Мобильный WalletConnect (QR) активируется после настройки Reown project id у Sarraff.',
    noEvmTitle: 'Кошелёк EVM в этом браузере не найден',
    noEvmBody: 'Установите расширение кошелька или откройте Sarraff внутри приложения вашего кошелька.',
    installMetaMask: 'Установить MetaMask',
    installTrust: 'Установить Trust Wallet',
    openMetaMask: 'Открыть в MetaMask',
    openTrust: 'Открыть в Trust Wallet',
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

const STEP_NUMBERS = { en: ['1', '2', '3'], fa: ['۱', '۲', '۳'], ru: ['1', '2', '3'] } as const;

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

export default function WalletTag({ lang }: { lang: UiLang }) {
  const w = useWalletState();
  const c: Copy = COPY[lang];
  const [open, setOpen] = useState(false);
  const [activeFamily, setActiveFamily] = useState<WalletFamily>('evm');
  const [copied, setCopied] = useState<string | null>(null);
  const [pageUrl, setPageUrl] = useState('');
  const tagBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const copyTimer = useRef<number | undefined>(undefined);

  const connected = !!w.displayAddress;
  const anyConnecting = w.evm.connecting || w.ton.connecting || w.solana.connecting;
  const evmUnsupportedShown = w.effectiveFamily === 'evm' && w.evm.unsupported;

  const openModal = () => {
    w.evm.clearError();
    w.ton.clearError();
    w.solana.clearError();
    w.solana.refreshDetected();
    setActiveFamily(w.effectiveFamily);
    try {
      setPageUrl(window.location.href);
    } catch {
      setPageUrl('');
    }
    setOpen(true);
  };

  const closeModal = () => {
    setOpen(false);
    tagBtnRef.current?.focus();
  };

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // A fresh connection moves the detail view to that family.
  useEffect(() => {
    if (open) setActiveFamily(w.displayFamily);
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
    f === 'evm' ? (w.evm.hasWalletConnect ? c.evmStdReal : c.evmStdInjected) : f === 'ton' ? c.tonStd : c.solanaStd;
  const familyAddress = (f: WalletFamily) =>
    f === 'evm' ? w.evm.address : f === 'ton' ? w.ton.address : w.solana.address;

  const metamaskDappUrl = pageUrl
    ? `https://metamask.app.link/dapp/${pageUrl.replace(/^https?:\/\//, '')}`
    : 'https://metamask.io/download/';
  const trustDappUrl = pageUrl
    ? `https://link.trustwallet.com/open_url?coin_id=60&url=${encodeURIComponent(pageUrl)}`
    : 'https://trustwallet.com/download';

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

  return (
    <>
      <div className={homeStyles.address}>
        <button
          type="button"
          className={`${homeStyles.eth} ${styles.netButton}`}
          onClick={openModal}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={connected ? c.tagManageAria : c.tagConnectAria}
        >
          <span
            className={`${homeStyles.iconcolorDot} ${
              evmUnsupportedShown ? styles.dotWarn : connected ? '' : anyConnecting ? styles.dotPulse : styles.dotOff
            }`}
          >
            <Image className={homeStyles.vectorIcon} width={6} height={6} sizes="100vw" alt="" src="homePage/icon/vector.svg" />
          </span>
          <span className={homeStyles.bsc}>{w.displayNetwork ?? c.title}</span>
        </button>
        <button
          ref={tagBtnRef}
          type="button"
          className={`${homeStyles.tag} ${styles.tagButton}`}
          onClick={openModal}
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
            <div className={styles.panelHead}>
              <div className={styles.panelTitle}>{c.title}</div>
              <button ref={closeBtnRef} type="button" className={styles.closeBtn} onClick={closeModal} aria-label={c.close}>
                ✕
              </button>
            </div>
            <p className={styles.panelSub}>{c.sub}</p>

            <ol className={styles.steps} aria-hidden="true">
              {[c.stepFamily, c.stepNetwork, c.stepConnect].map((label, i) => (
                <li key={label} className={w.anyConnected && i < 2 ? styles.stepDone : ''}>
                  <span className={styles.stepN}>{STEP_NUMBERS[lang][i]}</span>
                  <span className={styles.stepLbl}>{label}</span>
                  {i < 2 && <span className={styles.stepSep} />}
                </li>
              ))}
            </ol>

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

            <div className={styles.tiles} role="group" aria-label={c.stepFamily}>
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
                    <span className={styles.tileTop}>
                      <span className={styles.tileDot} style={{ background: FAMILY_COLOR[f] }} />
                      <span className={styles.tileName}>{tileName(f)}</span>
                    </span>
                    <span className={styles.tileStd}>{tileStd(f)}</span>
                    {addr && (
                      <span className={styles.tileAddr} dir="ltr">
                        {shortenAddress(addr)}
                      </span>
                    )}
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
                ) : w.evm.hasWalletConnect ? (
                  <>
                    <button type="button" className={styles.bigBtn} disabled={w.evm.connecting} onClick={w.evm.connect}>
                      {w.evm.connecting ? c.connecting : c.connect}
                    </button>
                    <p className={styles.hint}>{c.evmHintReal}</p>
                  </>
                ) : w.evm.connectors.length > 0 ? (
                  <>
                    <div className={styles.connList}>
                      {w.evm.connectors.map((conn) => (
                        <button
                          key={conn.id}
                          type="button"
                          className={styles.connBtn}
                          disabled={w.evm.connecting}
                          onClick={() => w.evm.connectWithConnector(conn.id)}
                        >
                          {conn.icon ? (
                            // EIP-6963 wallet icons are data URIs from the wallet itself.
                            // eslint-disable-next-line @next/next/no-img-element
                            <img className={styles.connIcon} src={conn.icon} alt="" width={24} height={24} />
                          ) : (
                            <span className={styles.tileDot} style={{ background: FAMILY_COLOR.evm }} />
                          )}
                          <span className={styles.connName} dir="ltr">
                            {conn.name === 'Browser extension wallet' ? c.evmInjectedName : conn.name}
                          </span>
                          <span className={styles.connCta}>{w.evm.connecting ? c.connecting : c.connect}</span>
                        </button>
                      ))}
                    </div>
                    <p className={styles.hint}>{c.placeholderNote}</p>
                  </>
                ) : (
                  <div className={styles.noWalletBox}>
                    <p className={styles.noWalletTitle}>{c.noEvmTitle}</p>
                    <p className={styles.noWalletBody}>{c.noEvmBody}</p>
                    <div className={styles.btnRow}>
                      <a className={styles.ghostBtn} href={metamaskDappUrl} target="_blank" rel="noreferrer">
                        {c.openMetaMask}
                      </a>
                      <a className={styles.ghostBtn} href={trustDappUrl} target="_blank" rel="noreferrer">
                        {c.openTrust}
                      </a>
                      <a className={styles.textLink} href="https://metamask.io/download/" target="_blank" rel="noreferrer">
                        {c.installMetaMask}
                      </a>
                      <a className={styles.textLink} href="https://trustwallet.com/download" target="_blank" rel="noreferrer">
                        {c.installTrust}
                      </a>
                    </div>
                  </div>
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
                  <button type="button" className={styles.bigBtn} disabled={w.ton.connecting} onClick={w.ton.connect}>
                    {w.ton.connecting ? c.connecting : c.connect}
                  </button>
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
                  <div className={styles.connList}>
                    {(
                      [
                        { kind: 'phantom' as const, name: 'Phantom', detected: w.solana.detected.phantom, install: 'https://phantom.app' },
                        { kind: 'solflare' as const, name: 'Solflare', detected: w.solana.detected.solflare, install: 'https://solflare.com' },
                      ]
                    ).map((opt) =>
                      opt.detected ? (
                        <button
                          key={opt.kind}
                          type="button"
                          className={styles.connBtn}
                          disabled={w.solana.connecting}
                          onClick={() => w.solana.connect(opt.kind)}
                        >
                          <span className={styles.tileDot} style={{ background: FAMILY_COLOR.solana }} />
                          <span className={styles.connName} dir="ltr">
                            {opt.name}
                          </span>
                          <span className={styles.detectedBadge}>{c.detected}</span>
                          <span className={styles.connCta}>{w.solana.connecting ? c.connecting : c.connect}</span>
                        </button>
                      ) : (
                        <div key={opt.kind} className={styles.connBtnStatic}>
                          <span className={styles.tileDot} style={{ background: FAMILY_COLOR.solana }} />
                          <span className={styles.connName} dir="ltr">
                            {opt.name}
                          </span>
                          <a className={styles.connCtaLink} href={opt.install} target="_blank" rel="noreferrer">
                            {c.install}
                          </a>
                        </div>
                      ),
                    )}
                  </div>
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
