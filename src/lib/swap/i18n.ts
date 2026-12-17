import type { Lang } from '../content';
import { brandNameFor } from './branding';
import { FEE_DISPLAY, PINNED_TOKEN_SYMBOL } from './config';

// Swap widget strings. EN is canonical; FA and RU are fully translated.
// AR/ES translate the core flow and fall back to EN keys for the rest
// (spread order below), so no key is ever missing at runtime.
//
// White-label placeholders: {brand} (branding.ts brandNames), {pinnedSymbol}
// (config.ts PINNED_TOKENS), {feePct} / {pinnedFeePct} (config.ts
// FEE_DISPLAY) are interpolated once when SWAP_STRINGS is built below, so
// components never hardcode a brand or token name. Runtime placeholders
// ({pct}, {usd}, {token}, {chain}, {s}) are filled at render time via fill().

export interface SwapStrings {
  swap: string;
  youPay: string;
  youReceiveEst: string;
  balance: string;
  max: string;
  selectToken: string;
  searchToken: string;
  noTokensFound: string;
  importToken: string;
  importWarningTitle: string;
  importWarningBody: string;
  importConfirm: string;
  cancel: string;
  settings: string;
  slippage: string;
  slippageCustom: string;
  slippageHighWarn: string;
  slippageCapNote: string;
  close: string;
  enterAmount: string;
  connectWallet: string;
  connectTonWallet: string;
  connectSolanaWallet: string;
  fetchingRoute: string;
  refreshQuote: string;
  quoteIn: string; // "Quote refreshes in {s}s" — {s} replaced
  quoteStale: string;
  noRoute: string;
  noRouteHint: string;
  quotesUnavailable: string;
  retry: string;
  insufficientBalance: string; // {token}
  insufficientGas: string; // {token}
  switchNetwork: string; // {chain}
  swapNow: string;
  confirmSwap: string;
  approving: string; // {token}
  confirmInWallet: string;
  swapping: string;
  swapSuccess: string;
  received: string;
  viewTx: string;
  swapAgain: string;
  swapFailed: string;
  tryAgain: string;
  rate: string;
  minReceived: string;
  priceImpact: string;
  networkFee: string;
  route: string;
  otherRoutes: string;
  via: string;
  brandFeeIncluded: string; // {pct} {usd}
  brandFeeFromPay: string; // {pct} {usd}
  noBrandFee: string;
  impactAmberBanner: string;
  impactRedBanner: string;
  understandSwapAnyway: string;
  thinPoolNote: string;
  thinPoolLink: string;
  crossChainNote: string;
  recipientLabel: string; // {chain}
  recipientPlaceholder: string; // {chain}
  enterRecipient: string;
  invalidRecipient: string; // {chain}
  openFullSwap: string;
  selectChain: string;
  fromChain: string;
  toChain: string;
  sameTokenError: string;
  invalidAmount: string;
  walletRejected: string;
  expiredRequote: string;
  pageTitle: string;
  pageDescription: string;
  pageIntro: string;
  howTitle: string;
  howSteps: string[];
  feesTitle: string;
  feesBody: string;
  chainsTitle: string;
  chainsBody: string;
  safetyTitle: string;
  safetyBody: string;
}

const en: SwapStrings = {
  swap: 'Swap',
  youPay: 'You pay',
  youReceiveEst: 'You receive (est.)',
  balance: 'Balance',
  max: 'Max',
  selectToken: 'Select token',
  searchToken: 'Search name, symbol or paste address',
  noTokensFound: 'No tokens found.',
  importToken: 'Import token',
  importWarningTitle: 'Token not in {brand}’s list',
  importWarningBody:
    'This token is not in {brand}’s curated list. Scam tokens copy names and logos of real ones. Verify the contract address below character for character against an official source before importing.',
  importConfirm: 'I verified the address — import',
  cancel: 'Cancel',
  settings: 'Settings',
  slippage: 'Slippage tolerance',
  slippageCustom: 'Custom %',
  slippageHighWarn: 'High slippage: your trade may execute far from the quoted price.',
  slippageCapNote: 'Maximum 5%.',
  close: 'Close',
  enterAmount: 'Enter an amount',
  connectWallet: 'Connect wallet',
  connectTonWallet: 'Connect TON wallet',
  connectSolanaWallet: 'Connect Solana wallet',
  fetchingRoute: 'Fetching best route…',
  refreshQuote: 'Refresh quote',
  quoteIn: 'Refreshes in {s}s',
  quoteStale: 'Quote expired — refresh for a current price.',
  noRoute: 'No route found for this pair and amount.',
  noRouteHint: 'Try a smaller amount or a different pair.',
  quotesUnavailable: 'Quotes are temporarily unavailable.',
  retry: 'Retry',
  insufficientBalance: 'Insufficient {token} balance',
  insufficientGas: 'You need {token} for network fees',
  switchNetwork: 'Switch to {chain}',
  swapNow: 'Swap',
  confirmSwap: 'Confirm Swap',
  approving: 'Approving {token}…',
  confirmInWallet: 'Confirm in wallet…',
  swapping: 'Swapping…',
  swapSuccess: 'Swap successful',
  received: 'Received',
  viewTx: 'View transaction',
  swapAgain: 'Swap again',
  swapFailed: 'Swap failed',
  tryAgain: 'Try again',
  rate: 'Rate',
  minReceived: 'Minimum received',
  priceImpact: 'Price impact',
  networkFee: 'Network fee',
  route: 'Route',
  otherRoutes: 'Other routes',
  via: 'via',
  brandFeeIncluded: '{brand} fee: {pct} (≈ {usd}) — included in the rate above',
  brandFeeFromPay: '{brand} fee: {pct} (≈ {usd}) — taken from the amount you pay',
  noBrandFee: 'No {brand} fee on this route',
  impactAmberBanner: 'High price impact — the pool is thin at this size. Consider a smaller amount.',
  impactRedBanner:
    'Very high price impact — this pool is too thin for this size. You would lose a large share of your trade to price movement.',
  understandSwapAnyway: 'I understand — swap anyway',
  thinPoolNote: '{pinnedSymbol} on TON trades in a very thin pool — expect high impact.',
  thinPoolLink: 'Read the honest breakdown',
  crossChainNote: 'Cross-chain swap via Rango — delivery can take a few minutes.',
  recipientLabel: 'Your {chain} address (recipient)',
  recipientPlaceholder: 'Paste your {chain} address',
  enterRecipient: 'Enter your recipient address',
  invalidRecipient: 'That does not look like a valid {chain} address.',
  openFullSwap: 'Open full swap',
  selectChain: 'Select chain',
  fromChain: 'From chain',
  toChain: 'To chain',
  sameTokenError: 'Choose two different tokens.',
  invalidAmount: 'Enter a valid amount.',
  walletRejected: 'The request was rejected in your wallet.',
  expiredRequote: 'The quote expired before signing. A fresh quote was loaded — review and try again.',
  pageTitle: 'Swap crypto across chains',
  pageDescription:
    'Swap tokens non-custodially across BNB Chain, Ethereum, Polygon, Arbitrum, Base, Optimism, Avalanche, TON and Solana — with Bitcoin and Tron as cross-chain destinations. Live aggregated quotes with price-impact warnings, full fee disclosure and no fake fallback rates. {pinnedSymbol} pairs carry no {brand} fee.',
  pageIntro:
    'One non-custodial swap interface for BNB Chain, Ethereum, Polygon, Arbitrum, Base, Optimism, Avalanche, TON and Solana — including cross-chain swaps, with Bitcoin and Tron available as cross-chain destinations. Quotes are aggregated live across decentralized exchanges; every quote shows its price impact, minimum received, network fee and {brand}’s fee before you sign. If a quote cannot be fetched, the widget says so — it never shows an invented rate.',
  howTitle: 'How it works',
  howSteps: [
    'Pick a chain and tokens. {pinnedSymbol} is pinned on BNB Chain and TON; paste any contract address to import a token (with a verification warning).',
    'Enter an amount. The widget fetches live routes and shows the best net output, price impact, minimum received after slippage, and every fee — before you connect or sign anything.',
    'Connect the wallet for that chain family (EVM, TON Connect or Solana) and confirm. Approvals, when needed, are for the exact swap amount only.',
    'Verify the transaction on the chain explorer linked after the swap. {brand} never holds your funds or keys.',
  ],
  feesTitle: 'What it costs',
  feesBody:
    'Each quote discloses three costs: the pool/DEX fee inside the exchange rate, the network (gas) fee, and {brand}’s integrator fee — {feePct} on standard pairs, included in the quoted rate, and {pinnedFeePct} on {pinnedSymbol} pairs ({pinnedSymbol}/WBNB on BNB Chain and {pinnedSymbol} jetton pairs on TON). Some routes cannot carry a {brand} fee; those are labeled “no {brand} fee on this route”. Cross-chain routes add the bridge provider’s own fee, shown in the route summary.',
  chainsTitle: 'Chains and cross-chain swaps',
  chainsBody:
    'Same-chain swaps run on BNB Chain, Ethereum, Polygon, Arbitrum, Base, Optimism, Avalanche, TON (via STON.fi and DeDust liquidity) and Solana (via Jupiter routing). Choose different from/to chains for a cross-chain swap routed through Rango; cross-chain delivery can take a few minutes and settles in steps. Bitcoin and Tron are destination-only: pick them as the receive chain, paste your BTC or TRX address, and the swap settles there via Rango — no Bitcoin or Tron wallet connection is needed.',
  safetyTitle: 'Thin pools are labeled, not hidden',
  safetyBody:
    '{pinnedSymbol} trades in small pools. On BNB Chain the {pinnedSymbol}/WBNB pool moves noticeably on larger trades, and the {pinnedSymbol} jetton pool on TON holds roughly $1 of liquidity — a presence placeholder, not a market. The widget computes price impact on every quote: above 1% it is highlighted, above 5% a warning banner appears, and above 15% swapping requires an explicit extra confirmation. It never presents a mid-price as achievable for size.',
};

const fa: SwapStrings = {
  swap: 'سواپ',
  youPay: 'پرداخت می‌کنید',
  youReceiveEst: 'دریافت می‌کنید (تخمینی)',
  balance: 'موجودی',
  max: 'حداکثر',
  selectToken: 'انتخاب توکن',
  searchToken: 'جست‌وجوی نام، نماد یا چسباندن آدرس',
  noTokensFound: 'توکنی پیدا نشد.',
  importToken: 'وارد کردن توکن',
  importWarningTitle: 'این توکن در فهرست {brand} نیست',
  importWarningBody:
    'این توکن در فهرست منتخب {brand} نیست. توکن‌های کلاهبرداری نام و لوگوی توکن‌های واقعی را کپی می‌کنند. پیش از وارد کردن، آدرس قرارداد زیر را حرف‌به‌حرف با یک منبع رسمی بررسی کنید.',
  importConfirm: 'آدرس را بررسی کردم — وارد کن',
  cancel: 'لغو',
  settings: 'تنظیمات',
  slippage: 'تحمل اسلیپیج',
  slippageCustom: 'درصد دلخواه',
  slippageHighWarn: 'اسلیپیج بالا: ممکن است معامله با فاصله زیادی از قیمت اعلام‌شده اجرا شود.',
  slippageCapNote: 'حداکثر ۵٪.',
  close: 'بستن',
  enterAmount: 'مبلغ را وارد کنید',
  connectWallet: 'اتصال کیف پول',
  connectTonWallet: 'اتصال کیف پول تون',
  connectSolanaWallet: 'اتصال کیف پول سولانا',
  fetchingRoute: 'در حال یافتن بهترین مسیر…',
  refreshQuote: 'به‌روزرسانی قیمت',
  quoteIn: 'به‌روزرسانی تا {s} ثانیه',
  quoteStale: 'قیمت منقضی شده — برای قیمت فعلی به‌روزرسانی کنید.',
  noRoute: 'برای این جفت و مبلغ مسیری پیدا نشد.',
  noRouteHint: 'مبلغ کوچک‌تر یا جفت دیگری را امتحان کنید.',
  quotesUnavailable: 'قیمت‌ها موقتاً در دسترس نیستند.',
  retry: 'تلاش دوباره',
  insufficientBalance: 'موجودی {token} کافی نیست',
  insufficientGas: 'برای کارمزد شبکه به {token} نیاز دارید',
  switchNetwork: 'تغییر شبکه به {chain}',
  swapNow: 'سواپ',
  confirmSwap: 'تأیید سواپ',
  approving: 'در حال تأیید {token}…',
  confirmInWallet: 'در کیف پول تأیید کنید…',
  swapping: 'در حال سواپ…',
  swapSuccess: 'سواپ انجام شد',
  received: 'دریافت شد',
  viewTx: 'مشاهده تراکنش',
  swapAgain: 'سواپ دوباره',
  swapFailed: 'سواپ ناموفق بود',
  tryAgain: 'تلاش دوباره',
  rate: 'نرخ',
  minReceived: 'حداقل دریافتی',
  priceImpact: 'اثر بر قیمت',
  networkFee: 'کارمزد شبکه',
  route: 'مسیر',
  otherRoutes: 'مسیرهای دیگر',
  via: 'از طریق',
  brandFeeIncluded: 'کارمزد {brand}: {pct} (تقریباً {usd}) — در نرخ بالا لحاظ شده است',
  brandFeeFromPay: 'کارمزد {brand}: {pct} (تقریباً {usd}) — از مبلغ پرداختی شما کسر می‌شود',
  noBrandFee: 'در این مسیر کارمزد {brand} وجود ندارد',
  impactAmberBanner: 'اثر بر قیمت بالاست — استخر برای این حجم کم‌عمق است. مبلغ کوچک‌تری را در نظر بگیرید.',
  impactRedBanner:
    'اثر بر قیمت بسیار بالاست — این استخر برای این حجم بیش از حد کم‌عمق است. بخش بزرگی از معامله‌تان به‌خاطر حرکت قیمت از دست می‌رود.',
  understandSwapAnyway: 'می‌دانم — با این حال سواپ کن',
  thinPoolNote: '{pinnedSymbol} روی تون در استخری بسیار کم‌عمق معامله می‌شود — اثر بر قیمت بالا خواهد بود.',
  thinPoolLink: 'توضیح شفاف را بخوانید',
  crossChainNote: 'سواپ بین‌زنجیره‌ای از طریق Rango — تحویل ممکن است چند دقیقه طول بکشد.',
  recipientLabel: 'آدرس {chain} شما (گیرنده)',
  recipientPlaceholder: 'آدرس {chain} خود را بچسبانید',
  enterRecipient: 'آدرس گیرنده را وارد کنید',
  invalidRecipient: 'این آدرس معتبر {chain} به نظر نمی‌رسد.',
  openFullSwap: 'باز کردن سواپ کامل',
  selectChain: 'انتخاب زنجیره',
  fromChain: 'زنجیره مبدأ',
  toChain: 'زنجیره مقصد',
  sameTokenError: 'دو توکن متفاوت انتخاب کنید.',
  invalidAmount: 'مبلغ معتبر وارد کنید.',
  walletRejected: 'درخواست در کیف پول شما رد شد.',
  expiredRequote: 'قیمت پیش از امضا منقضی شد. قیمت تازه بارگذاری شد — بررسی کنید و دوباره تلاش کنید.',
  pageTitle: 'سواپ کریپتو در چند زنجیره',
  pageDescription:
    'توکن‌ها را به‌صورت غیرحضانتی در زنجیره BNB، اتریوم، پالیگان، آربیتروم، بیس، آپتیمیسم، آوالانچ، تون و سولانا سواپ کنید — بیت‌کوین و ترون هم به‌عنوان مقصد بین‌زنجیره‌ای در دسترس‌اند. قیمت‌های زنده تجمیعی با هشدار اثر بر قیمت، افشای کامل کارمزد و بدون نرخ ساختگی. جفت‌های {pinnedSymbol} کارمزد {brand} ندارند.',
  pageIntro:
    'یک رابط سواپ غیرحضانتی برای زنجیره BNB، اتریوم، پالیگان، آربیتروم، بیس، آپتیمیسم، آوالانچ، تون و سولانا — از جمله سواپ بین‌زنجیره‌ای، با بیت‌کوین و ترون به‌عنوان مقصدهای بین‌زنجیره‌ای. قیمت‌ها به‌صورت زنده از {brand}ی‌های غیرمتمرکز تجمیع می‌شوند؛ هر قیمت پیش از امضا، اثر بر قیمت، حداقل دریافتی، کارمزد شبکه و کارمزد {brand} را نشان می‌دهد. اگر قیمتی قابل دریافت نباشد، ویجت همان را می‌گوید — هرگز نرخ ساختگی نشان نمی‌دهد.',
  howTitle: 'چطور کار می‌کند',
  howSteps: [
    'زنجیره و توکن‌ها را انتخاب کنید. {pinnedSymbol} در زنجیره BNB و تون در ابتدای فهرست است؛ هر آدرس قراردادی را برای وارد کردن توکن بچسبانید (با هشدار بررسی).',
    'مبلغ را وارد کنید. ویجت مسیرهای زنده را می‌گیرد و بهترین خروجی خالص، اثر بر قیمت، حداقل دریافتی پس از اسلیپیج و همه کارمزدها را نشان می‌دهد — پیش از اتصال یا امضای هر چیز.',
    'کیف پول همان خانواده زنجیره (EVM، TON Connect یا سولانا) را وصل و تأیید کنید. تأییدیه‌ها، در صورت نیاز، فقط به اندازه مبلغ دقیق سواپ هستند.',
    'تراکنش را در کاوشگر زنجیره که پس از سواپ لینک می‌شود بررسی کنید. {brand} هرگز وجوه یا کلیدهای شما را نگه نمی‌دارد.',
  ],
  feesTitle: 'هزینه‌ها چیست',
  feesBody:
    'هر قیمت سه هزینه را افشا می‌کند: کارمزد استخر/{brand}ی در دل نرخ تبدیل، کارمزد شبکه (گس) و کارمزد یکپارچه‌ساز {brand} — {feePct} در جفت‌های استاندارد، لحاظ‌شده در نرخ اعلام‌شده، و {pinnedFeePct} در جفت‌های {pinnedSymbol} ({pinnedSymbol}/WBNB در زنجیره BNB و جفت‌های جتون {pinnedSymbol} در تون). برخی مسیرها نمی‌توانند کارمزد {brand} داشته باشند؛ آن‌ها با برچسب «در این مسیر کارمزد {brand} وجود ندارد» مشخص می‌شوند. مسیرهای بین‌زنجیره‌ای کارمزد خود ارائه‌دهنده پل را اضافه می‌کنند که در خلاصه مسیر نشان داده می‌شود.',
  chainsTitle: 'زنجیره‌ها و سواپ بین‌زنجیره‌ای',
  chainsBody:
    'سواپ‌های هم‌زنجیره روی زنجیره BNB، اتریوم، پالیگان، آربیتروم، بیس، آپتیمیسم، آوالانچ، تون (از طریق نقدینگی STON.fi و DeDust) و سولانا (از طریق مسیریابی Jupiter) انجام می‌شوند. برای سواپ بین‌زنجیره‌ای از طریق Rango، زنجیره مبدأ و مقصد متفاوت انتخاب کنید؛ تحویل بین‌زنجیره‌ای ممکن است چند دقیقه طول بکشد و در چند گام تسویه می‌شود. بیت‌کوین و ترون فقط مقصد هستند: آن‌ها را به‌عنوان زنجیره دریافت انتخاب کنید، آدرس BTC یا TRX خود را بچسبانید و سواپ از طریق Rango همان‌جا تسویه می‌شود — نیازی به اتصال کیف پول بیت‌کوین یا ترون نیست.',
  safetyTitle: 'استخرهای کم‌عمق برچسب می‌خورند، پنهان نمی‌شوند',
  safetyBody:
    '{pinnedSymbol} در استخرهای کوچک معامله می‌شود. در زنجیره BNB استخر {pinnedSymbol}/WBNB با معاملات بزرگ‌تر به‌طور محسوس حرکت می‌کند و استخر جتون {pinnedSymbol} در تون حدود ۱ دلار نقدینگی دارد — یک جای‌نگه‌دار حضور و مرجع قیمت، نه یک بازار. ویجت در هر قیمت اثر بر قیمت را محاسبه می‌کند: بالای ۱٪ برجسته می‌شود، بالای ۵٪ بنر هشدار می‌آید و بالای ۱۵٪ سواپ به تأیید اضافه صریح نیاز دارد. هرگز قیمت میانی را برای حجم‌های بزرگ قابل دستیابی نشان نمی‌دهد.',
};

// RU: fully translated. AR/ES: core flow translated; remaining keys
// fall back to EN.
const ru: SwapStrings = {
  swap: 'Обмен',
  youPay: 'Вы отдаёте',
  youReceiveEst: 'Вы получаете (оценка)',
  balance: 'Баланс',
  max: 'Макс',
  selectToken: 'Выбрать токен',
  searchToken: 'Поиск по имени, символу или вставьте адрес',
  noTokensFound: 'Токены не найдены.',
  importToken: 'Импортировать токен',
  importWarningTitle: 'Токена нет в списке {brand}',
  importWarningBody:
    'Этого токена нет в проверенном списке {brand}. Мошеннические токены копируют названия и логотипы настоящих. Перед импортом сверьте адрес контракта ниже посимвольно с официальным источником.',
  importConfirm: 'Адрес проверен — импортировать',
  cancel: 'Отмена',
  settings: 'Настройки',
  slippage: 'Допуск проскальзывания',
  slippageCustom: 'Свой %',
  slippageHighWarn: 'Высокое проскальзывание: сделка может исполниться далеко от котируемой цены.',
  slippageCapNote: 'Максимум 5%.',
  close: 'Закрыть',
  enterAmount: 'Введите сумму',
  connectWallet: 'Подключить кошелёк',
  connectTonWallet: 'Подключить кошелёк TON',
  connectSolanaWallet: 'Подключить кошелёк Solana',
  fetchingRoute: 'Ищем лучший маршрут…',
  refreshQuote: 'Обновить котировку',
  quoteIn: 'Обновление через {s} с',
  quoteStale: 'Котировка устарела — обновите, чтобы получить актуальную цену.',
  noRoute: 'Маршрут для этой пары и суммы не найден.',
  noRouteHint: 'Попробуйте меньшую сумму или другую пару.',
  quotesUnavailable: 'Котировки временно недоступны.',
  retry: 'Повторить',
  insufficientBalance: 'Недостаточно {token}',
  insufficientGas: 'Нужен {token} для сетевых комиссий',
  switchNetwork: 'Переключиться на {chain}',
  swapNow: 'Обменять',
  confirmSwap: 'Подтвердить обмен',
  approving: 'Разрешение {token}…',
  confirmInWallet: 'Подтвердите в кошельке…',
  swapping: 'Обмен…',
  swapSuccess: 'Обмен выполнен',
  received: 'Получено',
  viewTx: 'Посмотреть транзакцию',
  swapAgain: 'Обменять ещё',
  swapFailed: 'Обмен не удался',
  tryAgain: 'Попробовать снова',
  rate: 'Курс',
  minReceived: 'Минимум к получению',
  priceImpact: 'Влияние на цену',
  networkFee: 'Сетевая комиссия',
  route: 'Маршрут',
  otherRoutes: 'Другие маршруты',
  via: 'через',
  brandFeeIncluded: 'Комиссия {brand}: {pct} (≈ {usd}) — включена в курс выше',
  brandFeeFromPay: 'Комиссия {brand}: {pct} (≈ {usd}) — удерживается из отдаваемой суммы',
  noBrandFee: 'На этом маршруте нет комиссии {brand}',
  impactAmberBanner: 'Высокое влияние на цену — пул мал для такого объёма. Рассмотрите меньшую сумму.',
  impactRedBanner:
    'Очень высокое влияние на цену — этот пул слишком мал для такого объёма. Значительная часть сделки потеряется из-за движения цены.',
  understandSwapAnyway: 'Я понимаю — обменять всё равно',
  thinPoolNote: '{pinnedSymbol} в TON торгуется в очень тонком пуле — ожидайте высокое влияние на цену.',
  thinPoolLink: 'Читать честный разбор',
  crossChainNote: 'Межсетевой обмен через Rango — доставка может занять несколько минут.',
  recipientLabel: 'Ваш адрес {chain} (получатель)',
  recipientPlaceholder: 'Вставьте ваш адрес {chain}',
  enterRecipient: 'Введите адрес получателя',
  invalidRecipient: 'Это не похоже на действительный адрес {chain}.',
  openFullSwap: 'Открыть полный обмен',
  selectChain: 'Выбрать сеть',
  fromChain: 'Сеть отправления',
  toChain: 'Сеть получения',
  sameTokenError: 'Выберите два разных токена.',
  invalidAmount: 'Введите корректную сумму.',
  walletRejected: 'Запрос был отклонён в вашем кошельке.',
  expiredRequote: 'Котировка истекла до подписания. Загружена свежая котировка — проверьте и попробуйте снова.',
  pageTitle: 'Обмен криптовалюты между сетями',
  pageDescription:
    'Обменивайте токены без кастодиального хранения в BNB Chain, Ethereum, Polygon, Arbitrum, Base, Optimism, Avalanche, TON и Solana — Bitcoin и Tron доступны как межсетевые назначения. Живые агрегированные котировки с предупреждениями о влиянии на цену, полным раскрытием комиссий и без выдуманных запасных курсов. Пары {pinnedSymbol} — без комиссии {brand}.',
  pageIntro:
    'Один некастодиальный интерфейс обмена для BNB Chain, Ethereum, Polygon, Arbitrum, Base, Optimism, Avalanche, TON и Solana — включая межсетевые обмены, где Bitcoin и Tron доступны как назначения. Котировки агрегируются в реальном времени по децентрализованным биржам; каждая котировка до подписания показывает влияние на цену, минимум к получению, сетевую комиссию и комиссию {brand}. Если котировку получить нельзя, виджет прямо об этом говорит — он никогда не показывает выдуманный курс.',
  howTitle: 'Как это работает',
  howSteps: [
    'Выберите сеть и токены. {pinnedSymbol} закреплён в BNB Chain и TON; вставьте любой адрес контракта, чтобы импортировать токен (с предупреждением о проверке).',
    'Введите сумму. Виджет получает живые маршруты и показывает лучший чистый результат, влияние на цену, минимум к получению после проскальзывания и все комиссии — до подключения и подписания.',
    'Подключите кошелёк нужного семейства сетей (EVM, TON Connect или Solana) и подтвердите. Разрешения, когда они нужны, выдаются только на точную сумму обмена.',
    'Проверьте транзакцию в обозревателе сети, ссылка на который появится после обмена. {brand} никогда не хранит ваши средства и ключи.',
  ],
  feesTitle: 'Сколько это стоит',
  feesBody:
    'Каждая котировка раскрывает три издержек: комиссию пула/DEX внутри обменного курса, сетевую комиссию (газ) и интеграторскую комиссию {brand} — {feePct} на стандартных парах, включённую в котируемый курс, и {pinnedFeePct} на парах {pinnedSymbol} ({pinnedSymbol}/WBNB в BNB Chain и пары джеттона {pinnedSymbol} в TON). Некоторые маршруты не могут нести комиссию {brand}; они помечены «На этом маршруте нет комиссии {brand}». Межсетевые маршруты добавляют собственную комиссию провайдера моста, которая показана в сводке маршрута.',
  chainsTitle: 'Сети и межсетевые обмены',
  chainsBody:
    'Обмены внутри одной сети работают в BNB Chain, Ethereum, Polygon, Arbitrum, Base, Optimism, Avalanche, TON (через ликвидность STON.fi и DeDust) и Solana (через маршрутизацию Jupiter). Выберите разные сети отправления и получения для межсетевого обмена через Rango; межсетевая доставка может занять несколько минут и проходит поэтапно. Bitcoin и Tron — только назначения: выберите их как сеть получения, вставьте свой адрес BTC или TRX, и обмен завершится там через Rango — подключение кошелька Bitcoin или Tron не требуется.',
  safetyTitle: 'Тонкие пулы помечаются, а не скрываются',
  safetyBody:
    '{pinnedSymbol} торгуется в небольших пулах. В BNB Chain пул {pinnedSymbol}/WBNB заметно движется на крупных сделках, а пул джеттона {pinnedSymbol} в TON держит около $1 ликвидности — это обозначение присутствия и ориентир цены, а не рынок. Виджет считает влияние на цену для каждой котировки: выше 1% оно подсвечивается, выше 5% появляется предупреждающий баннер, а выше 15% обмен требует явного дополнительного подтверждения. Среднерыночная цена никогда не выдаётся за достижимую для крупного объёма.',
};

const ar: SwapStrings = {
  ...en,
  swap: 'المبادلة',
  youPay: 'تدفع',
  youReceiveEst: 'تستلم (تقديري)',
  balance: 'الرصيد',
  max: 'الأقصى',
  selectToken: 'اختر رمزًا',
  searchToken: 'ابحث بالاسم أو الرمز أو الصق العنوان',
  enterAmount: 'أدخل مبلغًا',
  connectWallet: 'ربط المحفظة',
  connectTonWallet: 'ربط محفظة TON',
  connectSolanaWallet: 'ربط محفظة Solana',
  fetchingRoute: 'جارٍ البحث عن أفضل مسار…',
  refreshQuote: 'تحديث السعر',
  noRoute: 'لم يتم العثور على مسار لهذا الزوج والمبلغ.',
  quotesUnavailable: 'الأسعار غير متاحة مؤقتًا.',
  retry: 'إعادة المحاولة',
  insufficientBalance: 'رصيد {token} غير كافٍ',
  insufficientGas: 'تحتاج إلى {token} لرسوم الشبكة',
  switchNetwork: 'التبديل إلى {chain}',
  swapNow: 'مبادلة',
  swapSuccess: 'نجحت المبادلة',
  swapFailed: 'فشلت المبادلة',
  tryAgain: 'حاول مجددًا',
  minReceived: 'الحد الأدنى للاستلام',
  priceImpact: 'الأثر على السعر',
  networkFee: 'رسوم الشبكة',
  route: 'المسار',
  noBrandFee: 'لا توجد رسوم {brand} على هذا المسار',
  recipientLabel: 'عنوان {chain} الخاص بك (المستلم)',
  recipientPlaceholder: 'الصق عنوان {chain} الخاص بك',
  enterRecipient: 'أدخل عنوان المستلم',
  invalidRecipient: 'لا يبدو هذا عنوان {chain} صالحًا.',
  understandSwapAnyway: 'أفهم — بادل على أي حال',
  openFullSwap: 'فتح المبادلة الكاملة',
  settings: 'الإعدادات',
  slippage: 'تحمّل الانزلاق',
  close: 'إغلاق',
  cancel: 'إلغاء',
};

const es: SwapStrings = {
  ...en,
  swap: 'Intercambio',
  youPay: 'Pagas',
  youReceiveEst: 'Recibes (est.)',
  balance: 'Saldo',
  max: 'Máx',
  selectToken: 'Seleccionar token',
  searchToken: 'Busca por nombre, símbolo o pega la dirección',
  enterAmount: 'Ingresa un monto',
  connectWallet: 'Conectar billetera',
  connectTonWallet: 'Conectar billetera TON',
  connectSolanaWallet: 'Conectar billetera Solana',
  fetchingRoute: 'Buscando la mejor ruta…',
  refreshQuote: 'Actualizar cotización',
  noRoute: 'No se encontró ruta para este par y monto.',
  quotesUnavailable: 'Las cotizaciones no están disponibles temporalmente.',
  retry: 'Reintentar',
  insufficientBalance: 'Saldo insuficiente de {token}',
  insufficientGas: 'Necesitas {token} para las tarifas de red',
  switchNetwork: 'Cambiar a {chain}',
  swapNow: 'Intercambiar',
  swapSuccess: 'Intercambio exitoso',
  swapFailed: 'El intercambio falló',
  tryAgain: 'Intentar de nuevo',
  minReceived: 'Mínimo a recibir',
  priceImpact: 'Impacto en el precio',
  networkFee: 'Tarifa de red',
  route: 'Ruta',
  noBrandFee: 'Sin tarifa de {brand} en esta ruta',
  recipientLabel: 'Tu dirección de {chain} (destinatario)',
  recipientPlaceholder: 'Pega tu dirección de {chain}',
  enterRecipient: 'Ingresa la dirección del destinatario',
  invalidRecipient: 'Eso no parece una dirección de {chain} válida.',
  understandSwapAnyway: 'Entiendo — intercambiar de todos modos',
  openFullSwap: 'Abrir intercambio completo',
  settings: 'Ajustes',
  slippage: 'Tolerancia de deslizamiento',
  close: 'Cerrar',
  cancel: 'Cancelar',
};

export function fill(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? `{${k}}`);
}

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
function pctText(bps: number, lang: Lang): string {
  const pct = (bps / 100).toLocaleString('en-US', { maximumFractionDigits: 2 });
  if (lang === 'fa') return pct.replace(/\d/g, (d) => FA_DIGITS[Number(d)]).replace('.', '٫') + '٪';
  if (lang === 'ru') return pct.replace('.', ',') + '%';
  return pct + '%';
}

/** Interpolate the white-label placeholders ({brand}, {pinnedSymbol}, fees). */
function applyBrandVars(lang: Lang, strings: SwapStrings): SwapStrings {
  const vars = {
    brand: brandNameFor(lang),
    pinnedSymbol: PINNED_TOKEN_SYMBOL,
    feePct: pctText(FEE_DISPLAY.standardBps, lang),
    pinnedFeePct: pctText(FEE_DISPLAY.pinnedBps, lang),
  };
  const out = {} as Record<string, unknown>;
  for (const [k, v] of Object.entries(strings)) {
    out[k] = Array.isArray(v) ? v.map((x) => fill(x, vars)) : fill(v as string, vars);
  }
  return out as unknown as SwapStrings;
}

export const SWAP_STRINGS: Record<Lang, SwapStrings> = {
  en: applyBrandVars('en', en),
  fa: applyBrandVars('fa', fa),
  ru: applyBrandVars('ru', ru),
  ar: applyBrandVars('ar', ar),
  es: applyBrandVars('es', es),
};
