"use client";

// Minting page — create your own token with your own wallet.
// Three families, one flow each: form -> review (exact parameters +
// warnings) -> wallet signature -> result. The token is deployed by and
// owned by the connected wallet; Sarraff never holds keys or supply.
// This is a token-creation tool only: it does not sell tokens, promise
// value, or create liquidity.
import { useEffect, useMemo, useRef, useState } from 'react';
import { parseUnits } from 'viem';
import {
  useDeployContract,
  useWaitForTransactionReceipt,
  useWatchAsset,
} from 'wagmi';
import { usePrefs, type UiLang } from '../Site/prefs';
import { EVM_NETWORKS, useWalletState, type WalletFamily } from '../Wallet/useWalletState';
import { CHAINS } from '@/lib/swap/chains';
import { ERC20_TEMPLATE_ABI, ERC20_TEMPLATE_BYTECODE } from '@/lib/mint/erc20Template';
import styles from './mint.module.css';

type Step = 'form' | 'review' | 'pending' | 'done';

const COPY = {
  en: {
    title: 'Minting',
    intro:
      'Create your own token with your own wallet on EVM networks, TON, or Solana. The token is deployed by your wallet and the full initial supply goes to your wallet. Creating a token does not give it value, liquidity, or a market — those depend entirely on what you do next.',
    evm: 'EVM',
    ton: 'TON',
    solana: 'Solana',
    name: 'Token name',
    namePh: 'e.g. My Token',
    symbol: 'Symbol',
    symbolPh: 'e.g. MTK',
    decimals: 'Decimals',
    supply: 'Initial supply (whole tokens)',
    supplyPh: 'e.g. 1000000',
    network: 'Network',
    mintable: 'Mintable',
    mintableHint: 'The owner wallet can create more tokens later. Holders can see this on-chain.',
    burnable: 'Burnable',
    burnableHint: 'Any holder can permanently destroy their own tokens, reducing total supply.',
    description: 'Description (optional)',
    image: 'Image URL (optional)',
    imageHint: 'A public https link to a square PNG/JPG. Stored in the on-chain metadata.',
    review: 'Review parameters',
    back: 'Back to edit',
    deploy: 'Deploy token',
    connectFirst: 'Connect your wallet to deploy',
    connectEvm: 'Connect EVM wallet',
    connectTon: 'Connect TON wallet',
    connectSol: 'Connect Solana wallet',
    switchTo: 'Switch wallet to',
    reviewTitle: 'Review — check every parameter',
    warnTitle: 'Before you sign',
    warns: [
      'These parameters are permanent. Name, symbol, decimals and the mint/burn settings cannot be changed after deployment — a mistake means deploying a new token.',
      'You are the owner. Keep your wallet and seed phrase safe: whoever holds them controls this token. Sarraff cannot recover them for you.',
      'Test first: deploy once with a tiny supply, check the token in your wallet and on the explorer, then deploy the real one.',
      'You pay only the network fee. Creating a token does not create value, liquidity, or buyers, and nothing here is financial advice.',
    ],
    ack: 'I checked the parameters above and understand they cannot be changed after deployment.',
    owner: 'Owner (your wallet)',
    notConnected: 'not connected yet',
    supplyBase: 'Supply in base units',
    yes: 'Yes',
    no: 'No',
    pending: 'Waiting for your wallet and the network…',
    doneTitle: 'Token deployed',
    contractAddr: 'Contract address',
    masterAddr: 'Jetton master address',
    mintAddr: 'Mint address',
    copy: 'Copy',
    copied: 'Copied',
    viewExplorer: 'View on explorer',
    viewTonviewer: 'View on Tonviewer',
    viewSolscan: 'View on Solscan',
    addWallet: 'Add token to wallet',
    createAnother: 'Create another token',
    tonSent:
      'Transaction sent. The jetton master address above is final (it is derived from the deployment data); the contract becomes active on-chain within seconds. Check it on Tonviewer before sharing it.',
    tonStatus: 'On-chain status',
    tonActive: 'active',
    tonPending: 'not active yet — refresh in a few seconds',
    solMetaNote:
      'Name and symbol are written on-chain as Metaplex metadata. The metadata stays mutable, so you (the update authority) can add an image/URI later. Your wallet keeps the mint authority — you can mint more later or revoke it; there is no freeze authority.',
    evmNote:
      'The deployed contract is the standard template shown in the review step. You can verify its source on the explorer against the template source published by Sarraff.',
    tonAdminNote:
      'Your wallet is the jetton admin: only it can mint more or update the metadata later.',
    errName: 'Enter a token name (1–64 characters; Solana metadata allows at most 32).',
    errSymbol: 'Enter a symbol (letters/numbers, no spaces; Solana metadata allows at most 10 characters).',
    errDecimals: 'Decimals must be a whole number in the allowed range.',
    errSupply: 'Enter an initial supply greater than zero.',
    errImage: 'Image URL must start with https:// (or leave it empty).',
    failed: 'Deployment failed',
    evmStd: 'ERC-20 (standard template)',
    tonStd: 'Jetton (TEP-74 standard minter)',
    solStd: 'SPL Token + Metaplex metadata',
    standard: 'Token standard',
    txHash: 'Transaction',
    feeNoteEvm: 'Network fee is paid in the network native coin and is shown by your wallet before you sign.',
    feeNoteTon: 'The deploy message carries 0.25 TON for contract storage and fees; unused TON returns to your wallet.',
    feeNoteSol: 'You pay Solana rent for the mint, token and metadata accounts plus the transaction fee (shown by your wallet).',
  },
  fa: {
    title: 'ضرب توکن',
    intro:
      'توکن خودتان را با کیف پول خودتان روی شبکه‌های EVM، تون یا سولانا بسازید. توکن با کیف پول شما مستقر می‌شود و تمام عرضه اولیه به کیف پول شما می‌رسد. ساخت توکن به آن ارزش، نقدینگی یا بازار نمی‌دهد؛ این‌ها کاملاً به قدم بعدی شما بستگی دارد.',
    evm: 'EVM',
    ton: 'تون',
    solana: 'سولانا',
    name: 'نام توکن',
    namePh: 'مثلاً My Token',
    symbol: 'نماد',
    symbolPh: 'مثلاً MTK',
    decimals: 'اعشار',
    supply: 'عرضه اولیه (توکن کامل)',
    supplyPh: 'مثلاً 1000000',
    network: 'شبکه',
    mintable: 'قابلیت ضرب بیشتر',
    mintableHint: 'کیف پول مالک می‌تواند بعداً توکن بیشتری بسازد. این موضوع روی زنجیره برای همه قابل مشاهده است.',
    burnable: 'قابلیت سوزاندن',
    burnableHint: 'هر دارنده می‌تواند توکن‌های خودش را برای همیشه نابود کند و عرضه کل را کاهش دهد.',
    description: 'توضیحات (اختیاری)',
    image: 'نشانی تصویر (اختیاری)',
    imageHint: 'لینک عمومی https به تصویر مربعی PNG/JPG. در فراداده روی زنجیره ذخیره می‌شود.',
    review: 'بازبینی پارامترها',
    back: 'بازگشت و ویرایش',
    deploy: 'استقرار توکن',
    connectFirst: 'برای استقرار، کیف پول را وصل کنید',
    connectEvm: 'اتصال کیف پول EVM',
    connectTon: 'اتصال کیف پول تون',
    connectSol: 'اتصال کیف پول سولانا',
    switchTo: 'تغییر شبکه کیف پول به',
    reviewTitle: 'بازبینی — همه پارامترها را بررسی کنید',
    warnTitle: 'پیش از امضا',
    warns: [
      'این پارامترها دائمی‌اند. نام، نماد، اعشار و تنظیمات ضرب/سوزاندن پس از استقرار قابل تغییر نیستند؛ اشتباه یعنی استقرار یک توکن جدید.',
      'مالک شمایید. کیف پول و عبارت بازیابی را امن نگه دارید: هرکس آن‌ها را داشته باشد کنترل این توکن را دارد. صراف نمی‌تواند آن‌ها را برای شما بازیابی کند.',
      'اول آزمایش کنید: یک بار با عرضه بسیار کم مستقر کنید، توکن را در کیف پول و کاوشگر بررسی کنید، بعد توکن اصلی را بسازید.',
      'فقط کارمزد شبکه را می‌پردازید. ساخت توکن ارزش، نقدینگی یا خریدار ایجاد نمی‌کند و هیچ‌کدام از این‌ها توصیه مالی نیست.',
    ],
    ack: 'پارامترهای بالا را بررسی کردم و می‌دانم پس از استقرار قابل تغییر نیستند.',
    owner: 'مالک (کیف پول شما)',
    notConnected: 'هنوز وصل نیست',
    supplyBase: 'عرضه به واحد پایه',
    yes: 'بله',
    no: 'خیر',
    pending: 'در انتظار کیف پول و شبکه…',
    doneTitle: 'توکن مستقر شد',
    contractAddr: 'نشانی قرارداد',
    masterAddr: 'نشانی مستر جتون',
    mintAddr: 'نشانی مینت',
    copy: 'کپی',
    copied: 'کپی شد',
    viewExplorer: 'مشاهده در کاوشگر',
    viewTonviewer: 'مشاهده در Tonviewer',
    viewSolscan: 'مشاهده در Solscan',
    addWallet: 'افزودن توکن به کیف پول',
    createAnother: 'ساخت توکن دیگر',
    tonSent:
      'تراکنش ارسال شد. نشانی مستر جتون بالا نهایی است (از داده‌های استقرار مشتق می‌شود)؛ قرارداد ظرف چند ثانیه روی زنجیره فعال می‌شود. پیش از اشتراک‌گذاری، آن را در Tonviewer بررسی کنید.',
    tonStatus: 'وضعیت روی زنجیره',
    tonActive: 'فعال',
    tonPending: 'هنوز فعال نیست — چند ثانیه بعد تازه‌سازی کنید',
    solMetaNote:
      'نام و نماد به‌صورت فراداده Metaplex روی زنجیره نوشته می‌شوند. فراداده قابل تغییر می‌ماند تا شما (مرجع به‌روزرسانی) بعداً تصویر/URI اضافه کنید. اختیار ضرب نزد کیف پول شما می‌ماند — می‌توانید بعداً بیشتر ضرب کنید یا آن را لغو کنید؛ اختیار فریز وجود ندارد.',
    evmNote:
      'قرارداد مستقرشده همان قالب استانداردی است که در مرحله بازبینی دیدید. می‌توانید سورس آن را در کاوشگر با سورس قالب منتشرشده توسط صراف تطبیق دهید.',
    tonAdminNote: 'کیف پول شما ادمین جتون است: فقط آن می‌تواند بعداً بیشتر ضرب کند یا فراداده را به‌روز کند.',
    errName: 'نام توکن را وارد کنید (۱ تا ۶۴ نویسه؛ فراداده سولانا حداکثر ۳۲ نویسه می‌پذیرد).',
    errSymbol: 'نماد را وارد کنید (حرف/عدد، بدون فاصله؛ فراداده سولانا حداکثر ۱۰ نویسه می‌پذیرد).',
    errDecimals: 'اعشار باید عدد صحیح در بازه مجاز باشد.',
    errSupply: 'عرضه اولیه بزرگ‌تر از صفر وارد کنید.',
    errImage: 'نشانی تصویر باید با https:// شروع شود (یا خالی بماند).',
    failed: 'استقرار ناموفق بود',
    evmStd: 'ERC-20 (قالب استاندارد)',
    tonStd: 'جتون (مینتر استاندارد TEP-74)',
    solStd: 'SPL Token + فراداده Metaplex',
    standard: 'استاندارد توکن',
    txHash: 'تراکنش',
    feeNoteEvm: 'کارمزد شبکه با کوین بومی شبکه پرداخت می‌شود و پیش از امضا در کیف پول شما نمایش داده می‌شود.',
    feeNoteTon: 'پیام استقرار ۰٫۲۵ تون برای ذخیره‌سازی قرارداد و کارمزد حمل می‌کند؛ تون مصرف‌نشده به کیف پول شما برمی‌گردد.',
    feeNoteSol: 'اجاره حساب‌های مینت، توکن و فراداده به‌علاوه کارمزد تراکنش را می‌پردازید (در کیف پول نمایش داده می‌شود).',
  },
  ru: {
    title: 'Создание токена',
    intro:
      'Создайте собственный токен своим кошельком в сетях EVM, TON или Solana. Токен развёртывается вашим кошельком, и вся начальная эмиссия поступает на ваш кошелёк. Создание токена не даёт ему ценности, ликвидности или рынка — всё зависит от ваших следующих шагов.',
    evm: 'EVM',
    ton: 'TON',
    solana: 'Solana',
    name: 'Название токена',
    namePh: 'например, My Token',
    symbol: 'Символ',
    symbolPh: 'например, MTK',
    decimals: 'Десятичные знаки',
    supply: 'Начальная эмиссия (целые токены)',
    supplyPh: 'например, 1000000',
    network: 'Сеть',
    mintable: 'Дополнительный выпуск',
    mintableHint: 'Кошелёк владельца сможет выпускать новые токены позже. Держатели видят это в блокчейне.',
    burnable: 'Сжигание',
    burnableHint: 'Любой держатель сможет навсегда уничтожить свои токены, уменьшив общую эмиссию.',
    description: 'Описание (необязательно)',
    image: 'URL изображения (необязательно)',
    imageHint: 'Публичная https-ссылка на квадратный PNG/JPG. Сохраняется в ончейн-метаданных.',
    review: 'Проверить параметры',
    back: 'Назад к редактированию',
    deploy: 'Развернуть токен',
    connectFirst: 'Подключите кошелёк для развёртывания',
    connectEvm: 'Подключить кошелёк EVM',
    connectTon: 'Подключить кошелёк TON',
    connectSol: 'Подключить кошелёк Solana',
    switchTo: 'Переключить кошелёк на',
    reviewTitle: 'Проверка — сверьте каждый параметр',
    warnTitle: 'Перед подписанием',
    warns: [
      'Эти параметры неизменны. Название, символ, десятичные знаки и настройки выпуска/сжигания нельзя изменить после развёртывания — ошибка означает развёртывание нового токена.',
      'Владелец — вы. Храните кошелёк и сид-фразу в безопасности: кто владеет ими, тот контролирует токен. Sarraff не сможет восстановить их за вас.',
      'Сначала протестируйте: разверните один токен с крошечной эмиссией, проверьте его в кошельке и обозревателе, затем разверните настоящий.',
      'Вы платите только сетевую комиссию. Создание токена не создаёт ценности, ликвидности или покупателей, и ничто здесь не является финансовой рекомендацией.',
    ],
    ack: 'Я проверил параметры выше и понимаю, что после развёртывания их нельзя изменить.',
    owner: 'Владелец (ваш кошелёк)',
    notConnected: 'ещё не подключён',
    supplyBase: 'Эмиссия в базовых единицах',
    yes: 'Да',
    no: 'Нет',
    pending: 'Ожидание кошелька и сети…',
    doneTitle: 'Токен развёрнут',
    contractAddr: 'Адрес контракта',
    masterAddr: 'Адрес мастер-контракта джеттона',
    mintAddr: 'Адрес выпуска (mint)',
    copy: 'Копировать',
    copied: 'Скопировано',
    viewExplorer: 'Посмотреть в обозревателе',
    viewTonviewer: 'Посмотреть в Tonviewer',
    viewSolscan: 'Посмотреть в Solscan',
    addWallet: 'Добавить токен в кошелёк',
    createAnother: 'Создать ещё один токен',
    tonSent:
      'Транзакция отправлена. Адрес мастер-контракта джеттона выше окончателен (он выводится из данных развёртывания); контракт станет активным в сети в течение нескольких секунд. Проверьте его в Tonviewer, прежде чем делиться.',
    tonStatus: 'Статус в сети',
    tonActive: 'активен',
    tonPending: 'ещё не активен — обновите через несколько секунд',
    solMetaNote:
      'Название и символ записываются в блокчейн как метаданные Metaplex. Метаданные остаются изменяемыми, поэтому вы (орган обновления) сможете позже добавить изображение/URI. Право выпуска остаётся у вашего кошелька — вы сможете выпустить ещё или отозвать его; права заморозки нет.',
    evmNote:
      'Развёрнутый контракт — стандартный шаблон, показанный на шаге проверки. Вы можете сверить его исходный код в обозревателе с исходником шаблона, опубликованным Sarraff.',
    tonAdminNote:
      'Ваш кошелёк — администратор джеттона: только он сможет выпускать ещё или обновлять метаданные.',
    errName: 'Введите название токена (1–64 символа; метаданные Solana допускают не более 32).',
    errSymbol: 'Введите символ (буквы/цифры, без пробелов; метаданные Solana допускают не более 10 символов).',
    errDecimals: 'Десятичные знаки должны быть целым числом в допустимом диапазоне.',
    errSupply: 'Введите начальную эмиссию больше нуля.',
    errImage: 'URL изображения должен начинаться с https:// (или оставьте поле пустым).',
    failed: 'Развёртывание не удалось',
    evmStd: 'ERC-20 (стандартный шаблон)',
    tonStd: 'Джеттон (стандартный минтер TEP-74)',
    solStd: 'SPL Token + метаданные Metaplex',
    standard: 'Стандарт токена',
    txHash: 'Транзакция',
    feeNoteEvm: 'Сетевая комиссия платится нативной монетой сети и показывается вашим кошельком до подписания.',
    feeNoteTon: 'Сообщение развёртывания несёт 0,25 TON на хранение контракта и комиссии; неиспользованный TON вернётся на ваш кошелёк.',
    feeNoteSol: 'Вы платите аренду Solana за аккаунты выпуска, токена и метаданных плюс комиссию транзакции (показывается кошельком).',
  },
} as const;

type Copy = { [K in keyof (typeof COPY)['en']]: K extends 'warns' ? readonly string[] : string };

interface FormState {
  name: string;
  symbol: string;
  decimals: string;
  supply: string;
  mintable: boolean;
  burnable: boolean;
  description: string;
  image: string;
}

const INITIAL: Record<WalletFamily, FormState> = {
  evm: { name: '', symbol: '', decimals: '18', supply: '', mintable: false, burnable: false, description: '', image: '' },
  ton: { name: '', symbol: '', decimals: '9', supply: '', mintable: false, burnable: false, description: '', image: '' },
  solana: { name: '', symbol: '', decimals: '9', supply: '', mintable: false, burnable: false, description: '', image: '' },
};

function validate(family: WalletFamily, f: FormState, c: Copy): string | null {
  const nameMax = family === 'solana' ? 32 : 64;
  if (!f.name.trim() || f.name.trim().length > nameMax) return c.errName;
  const symMax = family === 'solana' ? 10 : 16;
  if (!/^[A-Za-z0-9]{1,16}$/.test(f.symbol.trim()) || f.symbol.trim().length > symMax) return c.errSymbol;
  const decMax = family === 'evm' ? 18 : 9;
  const dec = Number(f.decimals);
  if (!Number.isInteger(dec) || dec < 0 || dec > decMax) return c.errDecimals;
  try {
    if (parseUnits(f.supply.trim() || '0', dec) <= 0n) return c.errSupply;
  } catch {
    return c.errSupply;
  }
  if (family === 'ton' && f.image.trim() && !f.image.trim().startsWith('https://')) return c.errImage;
  return null;
}

function shortAddr(a: string): string {
  return a.length > 22 ? `${a.slice(0, 10)}…${a.slice(-8)}` : a;
}

export default function MintPage() {
  const { lang } = usePrefs();
  const c = COPY[lang as UiLang];
  const wallet = useWalletState();

  const [family, setFamily] = useState<WalletFamily>('evm');
  const tabTouched = useRef(false);
  const [forms, setForms] = useState(INITIAL);
  const [step, setStep] = useState<Step>('form');
  const [ack, setAck] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState<{ address: string; txUrl?: string; addrUrl: string; txHash?: string } | null>(null);
  const [tonActive, setTonActive] = useState<boolean | null>(null);
  const [evmChainSel, setEvmChainSel] = useState<number>(56);

  const f = forms[family];
  const setF = (patch: Partial<FormState>) =>
    setForms((prev) => ({ ...prev, [family]: { ...prev[family], ...patch } }));

  // Default tab = the connected family (until the user picks a tab manually).
  useEffect(() => {
    if (tabTouched.current) return;
    if (wallet.ton.connected) setFamily('ton');
    else if (wallet.solana.connected) setFamily('solana');
    else if (wallet.evm.connected) setFamily('evm');
    else setFamily(wallet.displayFamily);
  }, [wallet.ton.connected, wallet.solana.connected, wallet.evm.connected, wallet.displayFamily]);

  useEffect(() => {
    if (wallet.evm.chainId) setEvmChainSel(wallet.evm.chainId);
  }, [wallet.evm.chainId]);

  // ---- EVM deploy (wagmi) ----
  const { deployContract, data: evmTxHash, error: evmDeployError, reset: resetDeploy } = useDeployContract();
  const { data: evmReceipt, isLoading: evmConfirming } = useWaitForTransactionReceipt({ hash: evmTxHash });
  const { watchAsset } = useWatchAsset();

  const evmChainDef = useMemo(
    () => Object.values(CHAINS).find((ch) => ch.evmChainId === evmChainSel),
    [evmChainSel],
  );

  useEffect(() => {
    if (family === 'evm' && evmReceipt?.contractAddress && step === 'pending') {
      const addr = evmReceipt.contractAddress;
      setResult({
        address: addr,
        addrUrl: evmChainDef ? evmChainDef.explorerAddress(addr) : '#',
        txUrl: evmChainDef && evmTxHash ? evmChainDef.explorerTx(evmTxHash) : undefined,
        txHash: evmTxHash,
      });
      setStep('done');
    }
  }, [evmReceipt, family, step, evmChainDef, evmTxHash]);

  useEffect(() => {
    if (evmDeployError && step === 'pending') {
      setError(`${c.failed}: ${evmDeployError.message.split('\n')[0]}`);
      setStep('review');
    }
  }, [evmDeployError, step, c.failed]);

  // ---- TON status poll after send ----
  useEffect(() => {
    if (family !== 'ton' || step !== 'done' || !result) return;
    let alive = true;
    let tries = 0;
    const check = async () => {
      try {
        const res = await fetch(`https://tonapi.io/v2/accounts/${encodeURIComponent(result.address)}`);
        if (res.ok) {
          const data = (await res.json()) as { status?: string };
          if (alive) setTonActive(data.status === 'active');
          if (data.status === 'active') return;
        }
      } catch {
        /* best effort */
      }
      tries += 1;
      if (alive && tries < 12) setTimeout(check, 5000);
    };
    void check();
    return () => {
      alive = false;
    };
  }, [family, step, result]);

  const decimalsNum = Number(f.decimals) || 0;
  const baseUnits = useMemo(() => {
    try {
      return parseUnits(f.supply.trim() || '0', decimalsNum).toString();
    } catch {
      return '—';
    }
  }, [f.supply, decimalsNum]);

  const ownerAddress =
    family === 'evm' ? wallet.evm.address : family === 'ton' ? wallet.ton.address : wallet.solana.address;
  const familyConnected = !!ownerAddress;

  function gotoReview() {
    const err = validate(family, f, c);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setAck(false);
    setStep('review');
  }

  async function deployEvm() {
    setError(null);
    setStep('pending');
    try {
      deployContract({
        abi: ERC20_TEMPLATE_ABI,
        bytecode: ERC20_TEMPLATE_BYTECODE,
        args: [
          f.name.trim(),
          f.symbol.trim(),
          decimalsNum,
          parseUnits(f.supply.trim(), decimalsNum),
          f.mintable,
          f.burnable,
        ],
        chainId: evmChainSel,
      });
    } catch (e) {
      setError(`${c.failed}: ${e instanceof Error ? e.message : String(e)}`);
      setStep('review');
    }
  }

  async function deployTon() {
    setError(null);
    setStep('pending');
    try {
      const { buildJettonDeploy } = await import('@/lib/mint/tonJetton');
      const { getTonConnectUI } = await import('../Swap/tonWallet');
      const { Cell } = await import('@ton/core');
      const { Buffer } = await import('buffer');
      const deploy = buildJettonDeploy({
        name: f.name.trim(),
        symbol: f.symbol.trim(),
        decimals: decimalsNum,
        initialSupply: parseUnits(f.supply.trim(), decimalsNum),
        description: f.description,
        image: f.image,
        admin: wallet.ton.address as string,
      });
      const master = deploy.masterAddress.toString();
      const ui = getTonConnectUI();
      const sent = await ui.sendTransaction({
        validUntil: Math.floor(Date.now() / 1000) + 600,
        messages: [
          {
            address: master,
            amount: deploy.amount,
            stateInit: deploy.stateInitBoc,
            payload: deploy.payloadBoc,
          },
        ],
      });
      let hash: string | undefined;
      try {
        hash = Cell.fromBoc(Buffer.from(sent.boc, 'base64'))[0].hash().toString('hex');
      } catch {
        /* best effort */
      }
      setTonActive(null);
      setResult({
        address: master,
        addrUrl: `https://tonviewer.com/${master}`,
        txUrl: hash ? `https://tonviewer.com/transaction/${hash}` : undefined,
        txHash: hash,
      });
      setStep('done');
    } catch (e) {
      setError(`${c.failed}: ${e instanceof Error ? e.message : String(e)}`);
      setStep('review');
    }
  }

  async function deploySolana() {
    setError(null);
    setStep('pending');
    try {
      const { buildSolanaMint } = await import('@/lib/mint/solanaMint');
      const sol = await import('../Swap/solanaWallet');
      const { PublicKey } = await import('@solana/web3.js');
      const adapter = sol.currentSolanaAdapter();
      if (!adapter?.publicKey) throw new Error('Solana wallet is not connected');
      const connection = sol.getSolanaConnection();
      const build = await buildSolanaMint(connection, {
        name: f.name.trim(),
        symbol: f.symbol.trim(),
        decimals: decimalsNum,
        initialSupply: parseUnits(f.supply.trim(), decimalsNum),
        payer: new PublicKey(adapter.publicKey.toBase58()),
      });
      const signature = await adapter.sendTransaction(build.transaction, connection, {
        signers: [build.mintKeypair],
      });
      const latest = await connection.getLatestBlockhash('confirmed');
      const confirmation = await connection.confirmTransaction(
        { signature, blockhash: build.transaction.recentBlockhash ?? latest.blockhash, lastValidBlockHeight: latest.lastValidBlockHeight },
        'confirmed',
      );
      if (confirmation.value.err) {
        throw new Error(`Transaction failed on-chain: ${JSON.stringify(confirmation.value.err)}`);
      }
      setResult({
        address: build.mintAddress,
        addrUrl: `https://solscan.io/account/${build.mintAddress}`,
        txUrl: `https://solscan.io/tx/${signature}`,
        txHash: signature,
      });
      setStep('done');
    } catch (e) {
      setError(`${c.failed}: ${e instanceof Error ? e.message : String(e)}`);
      setStep('review');
    }
  }

  function deploy() {
    if (family === 'evm') void deployEvm();
    else if (family === 'ton') void deployTon();
    else void deploySolana();
  }

  function reset() {
    setStep('form');
    setResult(null);
    setError(null);
    setAck(false);
    setCopied(false);
    resetDeploy();
  }

  async function copyAddr() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  }

  const evmWrongNetwork = family === 'evm' && wallet.evm.connected && wallet.evm.chainId !== evmChainSel;

  return (
    <div className={styles.wrap}>
      <div className={styles.head}>
        <h1>{c.title}</h1>
        <p>{c.intro}</p>
      </div>

      <div className={styles.panel}>
        <div className={styles.tabs} role="tablist" aria-label={c.title}>
          {(['evm', 'ton', 'solana'] as WalletFamily[]).map((fam) => (
            <button
              key={fam}
              type="button"
              role="tab"
              aria-selected={family === fam}
              data-family={fam}
              className={`${styles.tab} ${family === fam ? styles.tabActive : ''}`}
              onClick={() => {
                tabTouched.current = true;
                setFamily(fam);
                reset();
              }}
            >
              {fam === 'evm' ? c.evm : fam === 'ton' ? c.ton : c.solana}
            </button>
          ))}
        </div>

        {step === 'form' && (
          <>
            <div className={styles.grid}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="mint-name">{c.name}</label>
                <input id="mint-name" className={styles.input} value={f.name} placeholder={c.namePh} onChange={(e) => setF({ name: e.target.value })} />
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="mint-symbol">{c.symbol}</label>
                <input id="mint-symbol" className={styles.input} value={f.symbol} placeholder={c.symbolPh} onChange={(e) => setF({ symbol: e.target.value.toUpperCase() })} />
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="mint-decimals">{c.decimals}</label>
                <input id="mint-decimals" className={styles.input} inputMode="numeric" value={f.decimals} onChange={(e) => setF({ decimals: e.target.value })} />
                <span className={styles.hint}>{family === 'evm' ? '0–18' : '0–9'}</span>
              </div>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="mint-supply">{c.supply}</label>
                <input id="mint-supply" className={styles.input} inputMode="decimal" value={f.supply} placeholder={c.supplyPh} onChange={(e) => setF({ supply: e.target.value })} />
              </div>
              {family === 'evm' && (
                <div className={`${styles.field} ${styles.fieldWide}`}>
                  <label className={styles.label} htmlFor="mint-network">{c.network}</label>
                  <select id="mint-network" className={styles.select} value={evmChainSel} onChange={(e) => setEvmChainSel(Number(e.target.value))}>
                    {EVM_NETWORKS.map((n) => (
                      <option key={n.chainId} value={n.chainId}>{n.name}</option>
                    ))}
                  </select>
                </div>
              )}
              {family === 'ton' && (
                <>
                  <div className={`${styles.field} ${styles.fieldWide}`}>
                    <label className={styles.label} htmlFor="mint-desc">{c.description}</label>
                    <textarea id="mint-desc" className={styles.textarea} value={f.description} onChange={(e) => setF({ description: e.target.value })} />
                  </div>
                  <div className={`${styles.field} ${styles.fieldWide}`}>
                    <label className={styles.label} htmlFor="mint-image">{c.image}</label>
                    <input id="mint-image" className={styles.input} dir="ltr" value={f.image} placeholder="https://…" onChange={(e) => setF({ image: e.target.value })} />
                    <span className={styles.hint}>{c.imageHint}</span>
                  </div>
                </>
              )}
            </div>

            {family === 'evm' && (
              <div className={styles.toggles}>
                <label className={styles.toggle}>
                  <input type="checkbox" checked={f.mintable} onChange={(e) => setF({ mintable: e.target.checked })} />
                  <span><b>{c.mintable}</b><span>{c.mintableHint}</span></span>
                </label>
                <label className={styles.toggle}>
                  <input type="checkbox" checked={f.burnable} onChange={(e) => setF({ burnable: e.target.checked })} />
                  <span><b>{c.burnable}</b><span>{c.burnableHint}</span></span>
                </label>
              </div>
            )}

            {error && <div className={styles.error} role="alert">{error}</div>}
            <button type="button" className={styles.cta} onClick={gotoReview}>{c.review}</button>
          </>
        )}

        {step === 'review' && (
          <>
            <h2 style={{ margin: '0 0 6px', fontSize: 19 }}>{c.reviewTitle}</h2>
            <dl className={styles.rows}>
              <div className={styles.row}><dt>{c.standard}</dt><dd>{family === 'evm' ? c.evmStd : family === 'ton' ? c.tonStd : c.solStd}</dd></div>
              {family === 'evm' && <div className={styles.row}><dt>{c.network}</dt><dd>{evmChainDef?.name ?? evmChainSel}</dd></div>}
              <div className={styles.row}><dt>{c.name}</dt><dd>{f.name.trim()}</dd></div>
              <div className={styles.row}><dt>{c.symbol}</dt><dd>{f.symbol.trim()}</dd></div>
              <div className={styles.row}><dt>{c.decimals}</dt><dd>{decimalsNum}</dd></div>
              <div className={styles.row}><dt>{c.supply}</dt><dd>{f.supply.trim()}</dd></div>
              <div className={styles.row}><dt>{c.supplyBase}</dt><dd className={styles.mono}>{baseUnits}</dd></div>
              {family === 'evm' && <div className={styles.row}><dt>{c.mintable}</dt><dd>{f.mintable ? c.yes : c.no}</dd></div>}
              {family === 'evm' && <div className={styles.row}><dt>{c.burnable}</dt><dd>{f.burnable ? c.yes : c.no}</dd></div>}
              {family === 'ton' && f.description.trim() && <div className={styles.row}><dt>{c.description}</dt><dd>{f.description.trim()}</dd></div>}
              {family === 'ton' && f.image.trim() && <div className={styles.row}><dt>{c.image}</dt><dd className={styles.mono}>{f.image.trim()}</dd></div>}
              <div className={styles.row}><dt>{c.owner}</dt><dd className={styles.mono}>{ownerAddress ? shortAddr(ownerAddress) : c.notConnected}</dd></div>
            </dl>

            <div className={styles.warn}>
              <b>{c.warnTitle}</b>
              <ul>
                {c.warns.map((w) => <li key={w}>{w}</li>)}
              </ul>
            </div>
            <p className={styles.note}>{family === 'evm' ? c.feeNoteEvm : family === 'ton' ? c.feeNoteTon : c.feeNoteSol}</p>
            {family === 'solana' && <p className={styles.note}>{c.solMetaNote}</p>}
            {family === 'ton' && <p className={styles.note}>{c.tonAdminNote}</p>}

            <label className={styles.ack}>
              <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} />
              <span>{c.ack}</span>
            </label>

            {error && <div className={styles.error} role="alert">{error}</div>}

            {!familyConnected ? (
              <>
                <p className={styles.note}>{c.connectFirst}</p>
                {family === 'evm' && <button type="button" className={styles.cta} onClick={wallet.evm.connect}>{c.connectEvm}</button>}
                {family === 'ton' && <button type="button" className={styles.cta} onClick={wallet.ton.connect}>{c.connectTon}</button>}
                {family === 'solana' && (
                  <div className={styles.solBtns}>
                    <button type="button" className={styles.smallBtn} onClick={() => wallet.solana.connect('phantom')}>Phantom</button>
                    <button type="button" className={styles.smallBtn} onClick={() => wallet.solana.connect('solflare')}>Solflare</button>
                  </div>
                )}
              </>
            ) : evmWrongNetwork ? (
              <button type="button" className={styles.cta} disabled={wallet.evm.switching} onClick={() => wallet.evm.switchNetwork(evmChainSel)}>
                {c.switchTo} {evmChainDef?.name ?? evmChainSel}
              </button>
            ) : (
              <button type="button" className={styles.cta} disabled={!ack} onClick={deploy}>{c.deploy}</button>
            )}
            <button type="button" className={styles.ghost} onClick={() => setStep('form')}>{c.back}</button>
          </>
        )}

        {step === 'pending' && (
          <>
            <p className={styles.note} style={{ fontSize: 14 }}>{c.pending}</p>
            {family === 'evm' && evmTxHash && evmChainDef && (
              <p className={styles.note}>
                <a className={styles.link} href={evmChainDef.explorerTx(evmTxHash)} target="_blank" rel="noreferrer">{c.viewExplorer}</a>
                {evmConfirming ? ' …' : ''}
              </p>
            )}
            {error && <div className={styles.error} role="alert">{error}</div>}
          </>
        )}

        {step === 'done' && result && (
          <>
            <div className={styles.resultBox}>
              <b>{c.doneTitle}</b>
              <div className={styles.label} style={{ marginBottom: 6 }}>
                {family === 'evm' ? c.contractAddr : family === 'ton' ? c.masterAddr : c.mintAddr}
              </div>
              <div className={styles.addrRow}>
                <span className={styles.addr}>{result.address}</span>
                <button type="button" className={styles.smallBtn} onClick={copyAddr}>{copied ? c.copied : c.copy}</button>
              </div>
              <p className={styles.note}>
                <a className={styles.link} href={result.addrUrl} target="_blank" rel="noreferrer">
                  {family === 'evm' ? c.viewExplorer : family === 'ton' ? c.viewTonviewer : c.viewSolscan}
                </a>
                {result.txUrl && (
                  <>
                    {' · '}
                    <a className={styles.link} href={result.txUrl} target="_blank" rel="noreferrer">{c.txHash}</a>
                  </>
                )}
              </p>
              {family === 'ton' && (
                <p className={styles.note}>
                  {c.tonStatus}: {tonActive === null ? '…' : tonActive ? c.tonActive : c.tonPending}
                </p>
              )}
            </div>

            {family === 'evm' && (
              <button
                type="button"
                className={styles.cta}
                onClick={() =>
                  watchAsset({
                    type: 'ERC20',
                    options: { address: result.address, symbol: f.symbol.trim(), decimals: decimalsNum },
                  })
                }
              >
                {c.addWallet}
              </button>
            )}
            {family === 'ton' && <p className={styles.note}>{c.tonSent}</p>}
            {family === 'evm' && <p className={styles.note}>{c.evmNote}</p>}
            {family === 'solana' && <p className={styles.note}>{c.solMetaNote}</p>}
            <button type="button" className={styles.ghost} onClick={reset}>{c.createAnother}</button>
          </>
        )}
      </div>
    </div>
  );
}
