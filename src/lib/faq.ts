// FAQ content — single source for /faq/ (EN), /fa/faq/ and /ru/faq/.
// EN is canonical; FA and RU are full translations of the same 27
// questions in the same order. Facts mirror the live systems (swap
// Worker providers/fees, liquidity config, mint templates); fee and
// risk copy is factual and promises no earnings. The FAQPage JSON-LD
// is built from this same data so page text and structured data can
// never drift apart.

export type FaqLang = 'en' | 'fa' | 'ru';

export interface FaqLink {
  label: string;
  href: string;
}

export interface FaqItem {
  id: string;
  q: string;
  /** Answer paragraphs; \n renders as a line break (lists). */
  a: string[];
  links?: FaqLink[];
}

export interface FaqSection {
  id: string;
  title: string;
  items: FaqItem[];
}

export interface FaqContent {
  title: string;
  lead: string;
  homeLabel: string;
  metaTitle: string;
  metaDescription: string;
  sections: FaqSection[];
}

const KRNT_BNB = '0xA0dcd9f952842E2e2e5E5441CC50007d169AcE5B';
const KRNT_TON = 'EQCxjVmStoNp6wNIjMFkUDcR29ujLkRvRrTKmsI-f5G8r_M-';

const en: FaqContent = {
  title: 'Frequently Asked Questions',
  lead: 'How Sarraff works — swaps, fees, wallets, liquidity and minting on a non-custodial DEX, in plain language.',
  homeLabel: 'Home',
  metaTitle: 'FAQ — Sarraff DEX: Swaps, Fees, Liquidity & Minting',
  metaDescription:
    'Sarraff FAQ: how the non-custodial DEX works — networks and quote providers, the 0.25% standard fee and 0% KRNT fee, slippage and price impact, wallet connection, PancakeSwap V2 and STON.fi liquidity risks, and minting your own ERC-20, TON jetton or Solana SPL token.',
  sections: [
    {
      id: 'basics',
      title: 'Basics',
      items: [
        {
          id: 'what-is-sarraff',
          q: 'What is Sarraff?',
          a: [
            'Sarraff is a FinTech media and crypto-education brand in the KARNET ecosystem, with a non-custodial decentralized exchange (DEX) interface at sarraff.in. On Sarraff you can swap tokens across several blockchains, provide liquidity to DEX pools, and create your own token — always directly from your own wallet.',
            'Sarraff is an interface, not a bank or a broker: it never holds your funds, and every transaction is signed by you in your wallet and settled on-chain. Content on Sarraff is education, not financial advice.',
          ],
        },
        {
          id: 'dex-vs-cex',
          q: 'What is a decentralized exchange (DEX), and how is it different from a centralized exchange (CEX)?',
          a: [
            'A decentralized exchange (DEX) is a marketplace where trades execute through smart contracts and liquidity pools on a blockchain, directly between your wallet and the pool. There is no company account in the middle: you keep custody of your assets before, during and after the trade.',
            'A centralized exchange (CEX) such as Binance or Coinbase holds your funds in its own accounts and matches trades on its internal ledger. That can be convenient, but you depend on the company to safeguard and release your assets. On a DEX like Sarraff, settlement is on-chain and public, and no one can freeze or move your funds for you — which also means no one can recover them if you lose your keys.',
          ],
        },
        {
          id: 'custody',
          q: 'Does Sarraff hold my funds or my keys?',
          a: [
            'No. Sarraff is non-custodial. Your tokens stay in your wallet until the moment a transaction you signed executes on-chain, and the result of the trade is sent back to your wallet by the smart contract.',
            'Your private keys and seed phrase never leave your wallet. Sarraff cannot see them, cannot move your funds, and will never ask for them. If anyone claiming to be Sarraff support asks for your seed phrase or private key, it is a scam.',
          ],
        },
        {
          id: 'networks',
          q: 'Which networks can I use on Sarraff?',
          a: [
            'For swaps, the network selector lists BNB Chain, Ethereum, Polygon, Arbitrum, Base, Optimism, Avalanche, TON and Solana. Bitcoin and Tron are available as cross-chain destinations: you paste a BTC or TRX recipient address and the swap settles there, with no Bitcoin or Tron wallet connection needed.',
            'Which routes actually return a quote depends on the providers behind each network (see the next question). Liquidity and minting have their own network lists, covered in their sections below.',
          ],
        },
      ],
    },
    {
      id: 'swapping',
      title: 'Swapping & fees',
      items: [
        {
          id: 'providers',
          q: 'Which exchanges and providers do Sarraff quotes come from?',
          a: [
            'Sarraff aggregates live quotes from several providers and shows the provider’s name on every quote: PancakeSwap (direct, BNB Chain), STON.fi and DeDust (TON), Jupiter (Solana), 0x (EVM networks) and Rango (cross-chain routes). When several providers return a route, the widget shows the best net output first and lists the other routes under “Other routes”.',
            'Honest status: PancakeSwap, STON.fi, DeDust and Jupiter are active. The 0x and Rango routes switch on as their provider keys are configured; until a route is active, the widget reports that no route is available for that pair instead of inventing a rate. The provider named on your quote is always the one that will execute it.',
          ],
        },
        {
          id: 'no-route',
          q: 'Why does the widget say “No route found” or “Quotes are temporarily unavailable”?',
          a: [
            'Because Sarraff fails closed: it only shows a rate when a provider actually returned one for your pair and amount. If no provider has a route — for example the pair has no pool, the amount is larger than the pool can serve, a provider route is not active yet, or a provider is temporarily unreachable — the widget says so plainly.',
            'It never fills the gap with a mid-price, a cached rate or an invented fallback. Try a smaller amount, a different pair, or refresh the quote in a few moments.',
          ],
        },
        {
          id: 'fees',
          q: 'What fees do I pay on a swap?',
          a: [
            'Every quote discloses its costs before you sign. There are up to three:',
            '• Pool/DEX fee — charged by the liquidity pool inside the exchange rate (for example 0.25% on PancakeSwap V2 pools). It goes to the pool’s liquidity providers, not to Sarraff.\n• Sarraff fee — 0.25% (25 bps) on standard pairs on fee-bearing routes, and 0% on KRNT pairs (KRNT/WBNB on BNB Chain and KRNT jetton pairs on TON). Some routes cannot carry a Sarraff fee — PancakeSwap direct on BNB Chain and DeDust on TON — and those quotes are labeled “No Sarraff fee on this route”. Cross-chain routes also include the bridge provider’s own fee, shown in the route summary.\n• Network (gas) fee — paid to the blockchain’s validators, separate from Sarraff (see the next question).',
            'The fee line on your quote shows the exact percentage and estimated amount that applies to that route. If it says there is no Sarraff fee, there is none.',
          ],
        },
        {
          id: 'gas',
          q: 'What are gas (network) fees, and why do I pay them?',
          a: [
            'Gas is the fee a blockchain charges to process and record your transaction. It is paid to the network’s validators in the network’s native coin (BNB on BNB Chain, ETH on Ethereum, TON on TON, SOL on Solana) — Sarraff does not collect it.',
            'You need a small balance of the native coin in your wallet for every transaction, including token approvals. Gas prices move with network congestion, so the same swap can cost more at busy times. Your wallet shows the estimated network fee before you confirm.',
          ],
        },
        {
          id: 'slippage',
          q: 'What is slippage, and how do I set it?',
          a: [
            'Slippage is the difference between the price quoted when you review a swap and the price when your transaction actually executes on-chain. Prices move between those moments, especially in thin pools. Your slippage tolerance is the maximum difference you accept: if the executed price would be worse than your tolerance, the swap reverts instead of filling at a bad price.',
            'On Sarraff the default tolerance is 0.5%. Open the settings (gear) icon in the swap widget to choose a preset or enter a custom value up to 5%. Every quote shows “Minimum received” — the least you can receive at your tolerance. Lower tolerance protects your price but makes failure more likely in fast or thin markets; higher tolerance fills more often but can execute far from the quoted price, so the widget warns you when it is set high.',
          ],
        },
        {
          id: 'price-impact',
          q: 'What is price impact? Why is it high for KRNT?',
          a: [
            'Price impact is how much your own trade moves the pool’s price. A pool prices trades from its reserves: the larger your trade is compared with the pool, the worse your average price. It is separate from slippage — slippage is movement after you quote; price impact is built into the quote itself.',
            'KRNT trades in small pools, so impact shows up quickly. The KRNT/WBNB pool on BNB Chain is small, and the KRNT jetton pool on TON holds roughly $1 of liquidity — a presence and price reference, not a deep market. Sarraff labels this instead of hiding it: impact above 1% is highlighted, above 5% a warning banner appears, and above 15% the swap needs an explicit extra confirmation. For KRNT, smaller amounts usually get a materially better price. Sarraff does not promise any KRNT price or liquidity level.',
          ],
        },
        {
          id: 'how-to-swap',
          q: 'How do I make a swap, step by step?',
          a: [
            '1. On the home page, pick the from/to networks and tokens. KRNT is pinned at the top of the BNB Chain and TON lists; you can also paste a contract address to import a token (verify it first — see the safety section).\n2. Enter an amount. The widget fetches live routes and shows the rate, price impact, minimum received, network fee and any Sarraff fee — before you connect or sign anything.\n3. Connect the wallet for that network family (EVM, TON Connect or Solana). If a token approval is needed, it is requested for the exact swap amount only.\n4. Review the quote and confirm in your wallet. Quotes expire after a few seconds; if yours expires, refresh and review the new numbers before signing.\n5. After execution, use the explorer link to verify the transaction on-chain.',
            'For a cross-chain swap, choose different from/to networks; delivery can take a few minutes and settles in steps. For Bitcoin or Tron destinations, paste your recipient address when prompted. Cross-chain routes activate with the Rango provider key — if the widget reports no route for a cross-chain pair, that route is not active yet.',
          ],
          links: [{ label: 'Open the swap page', href: '/' }],
        },
        {
          id: 'swap-failed',
          q: 'Why did my swap fail, expire, or receive less than the quoted amount?',
          a: [
            'Common causes:\n• Quote expired — prices are live, so a quote is only valid for a few seconds. Refresh and review the new quote.\n• Slippage exceeded — the price moved beyond your tolerance before execution, so the swap reverted to protect you. Your funds stay in your wallet (the network fee for the failed transaction is still spent).\n• Not enough native coin for gas — top up BNB, ETH, TON or SOL as needed.\n• Approval not completed — some tokens need a one-time approval transaction before the swap itself.\n• Pool too thin for the size — the route disappears or impact becomes extreme; try a smaller amount.',
            'Receiving slightly less than the headline estimate is normal when the price moves within your tolerance; you can never receive less than the “Minimum received” shown on the quote you signed.',
          ],
        },
      ],
    },
    {
      id: 'wallets',
      title: 'Wallets',
      items: [
        {
          id: 'which-wallets',
          q: 'Which wallets can I connect?',
          a: [
            'Sarraff connects three wallet families, and several can stay connected at the same time:\n• EVM (BNB Chain, Ethereum and the other EVM networks) — browser-extension and mobile wallets such as MetaMask and Trust Wallet, other WalletConnect-compatible wallets, and hardware wallets through their companion apps.\n• TON — wallets via TON Connect, such as Tonkeeper and Telegram Wallet.\n• Solana — Phantom and Solflare.',
            'Use the wallet button in the header or the connect button inside the swap, liquidity and minting pages. The header tag shows which wallet and network are active, and lets you switch networks or disconnect.',
          ],
        },
        {
          id: 'wallet-wont-connect',
          q: 'My wallet won’t connect. What should I try?',
          a: [
            'Work through these in order:\n1. Make sure the wallet is installed and unlocked, and approve the connection request inside the wallet app or extension — the request sometimes waits behind another window or notification.\n2. Check the network: for EVM swaps your wallet must be on the network you selected. Sarraff offers a “Switch network” button when they differ.\n3. On mobile, open sarraff.in inside your wallet’s built-in browser, or use the WalletConnect QR code from a desktop browser.\n4. Disconnect the site inside your wallet’s connected-sites list, reload the page, and connect again.\n5. Try a second wallet of the same family to rule out a wallet-side issue.',
            'Connection only shares your public address. If a page or person asks you to “verify” your wallet by entering your seed phrase, close it — that is always a scam.',
          ],
        },
        {
          id: 'wallet-safety',
          q: 'Is it safe to connect my wallet? What should I never share?',
          a: [
            'Connecting shares only your public address so the site can read balances and prepare transactions. Nothing moves until you sign a transaction in your wallet, and your wallet shows you what you are signing.',
            'Never share your seed phrase (recovery phrase) or private key with anyone — not with Sarraff, not with support, not in a form or a chat. Whoever has them controls your funds completely, and no legitimate service needs them. Before signing, check the amounts and the contract in the wallet confirmation; when in doubt, reject and re-check. For large amounts, consider a hardware wallet and a small test transaction first.',
          ],
        },
      ],
    },
    {
      id: 'liquidity',
      title: 'Liquidity',
      items: [
        {
          id: 'add-liquidity',
          q: 'How do I add liquidity?',
          a: [
            'Open the Liquidity page, choose a network and a token pair, and enter amounts for both tokens. If a pool for the pair exists, the second amount follows the pool’s current ratio and the page shows the pool reserves, the rate, your estimated pool share and LP tokens, and the minimum amounts after slippage. If no pool exists, your deposit creates it (read the warning in the risks question first).',
            'Connect your wallet, approve the tokens if asked (exact amounts), confirm the deposit in your wallet, and your LP position appears under “My liquidity”. EVM liquidity runs on PancakeSwap V2; TON liquidity runs on STON.fi v2. Every step is signed in your wallet — Sarraff never takes custody of the deposited tokens; they sit in the pool contracts.',
          ],
          links: [{ label: 'Open the Liquidity page', href: '/liquidity/' }],
        },
        {
          id: 'liquidity-fees',
          q: 'What does providing liquidity cost, and how do pool fees work?',
          a: [
            'Sarraff charges no fee on liquidity operations — the platform fee is 0%. You pay the network gas for the deposit and withdrawal transactions, and the pool’s own mechanics apply:',
            '• PancakeSwap V2 pools charge 0.25% on every swap. The fee stays in the pool, so your share of the pool grows as trades happen; you receive your share of accumulated fees when you withdraw.\n• STON.fi pools charge a swap fee set by the pool, shown as the pool’s LP fee in the pool details; fees accrue to the pool and are shared in proportion to pool share.',
            'How much you earn depends on trading volume and your share of the pool. Earnings are not guaranteed, and the value of your position can go down as well as up.',
          ],
        },
        {
          id: 'liquidity-risks',
          q: 'What are the risks of providing liquidity?',
          a: [
            'Read these before depositing — the Liquidity page also shows them and asks you to acknowledge them:\n• Impermanent loss — when the price ratio of the two tokens moves, your position can be worth less than simply holding both tokens. Pool fees may or may not make up the difference. The loss becomes permanent when you withdraw at the moved ratio.\n• Smart-contract risk — your tokens sit in the pool contracts (PancakeSwap V2 on EVM networks, STON.fi v2 on TON). A bug or exploit in those contracts can put deposited funds at risk. Sarraff is only an interface.\n• New-pool price risk — the first deposit into a new pool sets its starting price from the ratio you enter. If that price is far from the market, traders can profit from the difference at the pool’s expense immediately.\n• Token risk — a token in the pair can lose value, be illiquid, or turn out to be a scam token with a copied name. Verify both token contracts before depositing.',
            'Only provide liquidity you can afford to see fluctuate, and start small.',
          ],
        },
        {
          id: 'remove-liquidity',
          q: 'How do I see and remove my liquidity?',
          a: [
            'Connect your wallet on the Liquidity page: “My liquidity” lists your positions on the selected network with your pool share, LP token balance and the underlying token amounts. Choose “Remove”, pick how much to withdraw (a percentage of your position), and check the estimated amounts and the minimum received after slippage.',
            'Confirm in your wallet. Your LP tokens are burned and the underlying tokens return to your wallet at the pool’s ratio at execution time — on TON via STON.fi the received amounts can differ from the estimate if the ratio moves, and on EVM networks the wrapped side (for example WBNB) is unwrapped so you receive the native coin. You can withdraw at any time; there is no lock-up imposed by Sarraff.',
          ],
          links: [{ label: 'Open the Liquidity page', href: '/liquidity/' }],
        },
        {
          id: 'liquidity-networks',
          q: 'On which networks is liquidity available?',
          a: [
            'EVM liquidity uses PancakeSwap V2 and is available on BNB Chain, Ethereum, Arbitrum and Base. PancakeSwap V2 has no deployment on Polygon, Optimism or Avalanche, so the Liquidity page shows those networks as not available yet rather than pretending otherwise.',
            'TON liquidity runs on STON.fi v2. Solana pool operations are not live on Sarraff yet — the page marks Solana as coming soon; Solana swaps already work from the home page.',
          ],
        },
      ],
    },
    {
      id: 'minting',
      title: 'Minting your token',
      items: [
        {
          id: 'what-can-i-mint',
          q: 'What can I create on the Minting page?',
          a: [
            'You can create your own token with your own wallet on three families:\n• EVM networks — a standard ERC-20 token from Sarraff’s published template. You choose the name, symbol, decimals and initial supply, and whether the owner can mint more later and whether holders can burn their own tokens. The full template source is published so anyone can verify the deployed contract against it on a block explorer.\n• TON — a jetton using the standard TEP-74 minter: the same minter and wallet code pair that runs the live KRNT jetton. Your wallet becomes the jetton admin, and the initial supply is minted to your jetton wallet.\n• Solana — an SPL token with Metaplex metadata (name and symbol on-chain). Your wallet keeps the mint authority, so you can mint more later or revoke it; there is no freeze authority, and the metadata stays mutable so you can add an image or URI later.',
            'The flow is form → review of the exact parameters → wallet signature. Parameters are permanent: name, symbol, decimals and the mint/burn settings cannot be changed after deployment.',
          ],
          links: [{ label: 'Open the Minting page', href: '/minting/' }],
        },
        {
          id: 'mint-cost',
          q: 'What does minting cost?',
          a: [
            'You pay only network costs — Sarraff charges no minting fee:\n• EVM — the deployment transaction costs about 850,000 gas, paid in the network’s native coin. Your wallet shows the exact network fee before you sign.\n• TON — the deploy message carries 0.25 TON to cover contract storage and fees; unused TON returns to your wallet.\n• Solana — rent for the mint, token and metadata accounts (roughly 0.003 SOL in total) plus the transaction fee, shown by your wallet before you sign.',
            'Test first: deploy once with a tiny supply, check the token in your wallet and on the explorer, then deploy the real one.',
          ],
        },
        {
          id: 'after-mint',
          q: 'What do I own after minting? Does minting give my token a price or liquidity?',
          a: [
            'You own the token itself: the contract or mint address, the full initial supply in your wallet, and the owner/admin rights of the standard (for example the ERC-20 owner, the jetton admin, or the Solana mint authority). Keep that wallet and its seed phrase safe — whoever holds them controls the token, and Sarraff cannot recover them for you.',
            'Minting does not create value, a price, liquidity or buyers, and Sarraff does not list your token anywhere. To make it tradable you must create a pool and add liquidity yourself on the Liquidity page; the ratio of your first deposit sets the starting price, so check it carefully. Nothing on the Minting page is financial advice.',
          ],
          links: [
            { label: 'Open the Minting page', href: '/minting/' },
            { label: 'Open the Liquidity page', href: '/liquidity/' },
          ],
        },
      ],
    },
    {
      id: 'safety',
      title: 'Safety, languages & support',
      items: [
        {
          id: 'scams',
          q: 'How do I avoid scam tokens and fake Sarraff sites?',
          a: [
            `• Verify token contracts character for character against an official source before importing or trading a token. Scam tokens copy the names and logos of real ones; Sarraff warns you when a token is not in its curated list, but the check is yours to make. The official KRNT contracts are ${KRNT_BNB} on BNB Chain and ${KRNT_TON} (jetton master) on TON.\n• Use only sarraff.in — bookmark it and check the address bar. Fake sites copy the design and drain wallets that connect and sign.\n• Never enter your seed phrase or private key anywhere. Sarraff never asks for them, and support never will.\n• Read every wallet confirmation: amounts, token and contract. If something looks different from the quote you reviewed, reject it.\n• Start with a small test transaction for any new token, pool or wallet.`,
          ],
        },
        {
          id: 'audit',
          q: 'Is Sarraff audited?',
          a: [
            'Sarraff is an interface: swaps execute through the public contracts of the providers named on your quote (PancakeSwap, STON.fi, DeDust, Jupiter and the aggregators), liquidity sits in PancakeSwap V2 / STON.fi v2 pool contracts, and minted tokens use the published ERC-20 template, the standard TEP-74 jetton minter, or the SPL Token program.',
            'No third-party audit of Sarraff’s own contracts or template has been published yet, so treat that as an open fact, not a hidden one: verify token and contract addresses before trading, check the template source on the explorer, and size your first transactions small. Sarraff never holds your funds or keys at any point.',
          ],
        },
        {
          id: 'languages',
          q: 'Which languages and themes does Sarraff support?',
          a: [
            'The interface and this FAQ are available in English, Persian (فارسی, fully right-to-left) and Russian. Use the EN / فا / RU selector at the top of the page, or go directly to /faq/, /fa/faq/ and /ru/faq/. Articles are published in the same three languages.',
            'The sun/moon toggle switches between light and dark themes. Your language and theme choices are saved on your device.',
          ],
          links: [{ label: 'Read the Articles', href: '/articles/' }],
        },
        {
          id: 'support',
          q: 'How do I get support?',
          a: [
            'Start with this FAQ and the Articles section — most swap, wallet and liquidity questions are answered there. If you still need help, email support@krnt.in or reach the KARNET community on Telegram (@krntcoin).',
            'Include the network, your public wallet address, the transaction hash and a screenshot of the error if you have one — that is enough to trace what happened on-chain. Never send your seed phrase or private key; support will never ask for them, and anyone who does is not support.',
          ],
          links: [
            { label: 'Email support@krnt.in', href: 'mailto:support@krnt.in' },
            { label: 'Telegram: @krntcoin', href: 'https://t.me/krntcoin' },
            { label: 'Read the Articles', href: '/articles/' },
          ],
        },
      ],
    },
  ],
};

const fa: FaqContent = {
  title: 'پرسش‌های متداول',
  lead: 'صراف چطور کار می‌کند — سواپ، کارمزدها، کیف پول، نقدینگی و ساخت توکن در یک صرافی غیرمتمرکز غیرحضانتی، به زبان ساده.',
  homeLabel: 'خانه',
  metaTitle: 'پرسش‌های متداول — صرافی غیرمتمرکز صراف: سواپ، کارمزد، نقدینگی و ساخت توکن',
  metaDescription:
    'پرسش‌های متداول صراف: صرافی غیرمتمرکز غیرحضانتی چطور کار می‌کند — شبکه‌ها و ارائه‌دهندگان قیمت، کارمزد استاندارد ۰٫۲۵٪ و کارمزد صفر برای جفت‌های KRNT، لغزش قیمت و اثر بر قیمت، اتصال کیف پول، ریسک‌های نقدینگی PancakeSwap V2 و STON.fi و ساخت توکن ERC-20، جتون تون یا SPL سولانا.',
  sections: [
    {
      id: 'basics',
      title: 'مبانی',
      items: [
        {
          id: 'what-is-sarraff',
          q: 'صراف چیست؟',
          a: [
            'صراف یک برند رسانه‌ای فین‌تک و آموزش رمزارز در اکوسیستم کارنت (KARNET) است که در sarraff.in یک رابط صرافی غیرمتمرکز (DEX) غیرحضانتی دارد. در صراف می‌توانید در چند بلاکچین توکن سواپ کنید، به استخرهای صرافی غیرمتمرکز نقدینگی بدهید و توکن خودتان را بسازید — همیشه مستقیم از کیف پول خودتان.',
            'صراف یک رابط است، نه بانک یا کارگزار: هرگز وجوه شما را نگه نمی‌دارد و هر تراکنش را خودتان در کیف پولتان امضا می‌کنید و روی زنجیره تسویه می‌شود. محتوای صراف آموزش است، نه توصیه مالی.',
          ],
        },
        {
          id: 'dex-vs-cex',
          q: 'صرافی غیرمتمرکز (DEX) چیست و چه تفاوتی با صرافی متمرکز (CEX) دارد؟',
          a: [
            'صرافی غیرمتمرکز بازاری است که در آن معامله‌ها از طریق قراردادهای هوشمند و استخرهای نقدینگی روی بلاکچین انجام می‌شوند، مستقیم میان کیف پول شما و استخر. هیچ حساب شرکتی در میان نیست: پیش، حین و پس از معامله، حضانت دارایی‌ها نزد خودتان می‌ماند.',
            'صرافی متمرکز (CEX) مانند بایننس یا کوین‌بیس وجوه شما را در حساب‌های خودش نگه می‌دارد و معامله‌ها را در دفتر داخلی خودش تطبیق می‌دهد. این ممکن است راحت باشد، اما برای حفظ و آزادسازی دارایی به آن شرکت وابسته‌اید. در صرافی غیرمتمرکزی مانند صراف، تسویه روی زنجیره و عمومی است و هیچ‌کس نمی‌تواند وجوه شما را مسدود یا جابه‌جا کند — که یعنی اگر کلیدهایتان را گم کنید، هیچ‌کس نمی‌تواند آن‌ها را برگرداند.',
          ],
        },
        {
          id: 'custody',
          q: 'آیا صراف وجوه یا کلیدهای من را نگه می‌دارد؟',
          a: [
            'نه. صراف غیرحضانتی است. توکن‌های شما تا لحظه اجرای روی‌زنجیره‌ای تراکنشی که خودتان امضا کرده‌اید در کیف پولتان می‌مانند و نتیجه معامله را قرارداد هوشمند به کیف پول شما برمی‌گرداند.',
            'کلیدهای خصوصی و عبارت بازیابی شما هرگز از کیف پولتان خارج نمی‌شوند. صراف نمی‌تواند آن‌ها را ببیند، نمی‌تواند وجوه شما را جابه‌جا کند و هرگز آن‌ها را از شما نمی‌خواهد. اگر کسی با ادعای پشتیبانی صراف عبارت بازیابی یا کلید خصوصی خواست، کلاهبرداری است.',
          ],
        },
        {
          id: 'networks',
          q: 'در صراف از چه شبکه‌هایی می‌توانم استفاده کنم؟',
          a: [
            'برای سواپ، فهرست انتخاب شبکه شامل زنجیره BNB، اتریوم، پالیگان، آربیتروم، بیس، آپتیمیسم، آوالانچ، تون و سولانا است. بیت‌کوین و ترون به‌عنوان مقصد بین‌زنجیره‌ای در دسترس‌اند: آدرس گیرنده BTC یا TRX را می‌چسبانید و سواپ همان‌جا تسویه می‌شود، بدون نیاز به اتصال کیف پول بیت‌کوین یا ترون.',
            'اینکه کدام مسیرها واقعاً قیمت برمی‌گردانند به ارائه‌دهندگان پشت هر شبکه بستگی دارد (پرسش بعدی را ببینید). نقدینگی و ساخت توکن فهرست شبکه‌های خودشان را دارند که در بخش‌های مربوط آمده است.',
          ],
        },
      ],
    },
    {
      id: 'swapping',
      title: 'سواپ و کارمزدها',
      items: [
        {
          id: 'providers',
          q: 'قیمت‌های صراف از کدام صرافی‌ها و ارائه‌دهندگان می‌آیند؟',
          a: [
            'صراف قیمت‌های زنده چند ارائه‌دهنده را تجمیع می‌کند و نام ارائه‌دهنده را روی هر قیمت نشان می‌دهد: PancakeSwap (مستقیم، زنجیره BNB)، STON.fi و DeDust (تون)، Jupiter (سولانا)، 0x (شبکه‌های EVM) و Rango (مسیرهای بین‌زنجیره‌ای). وقتی چند ارائه‌دهنده مسیر برمی‌گردانند، ویجت بهترین خروجی خالص را اول نشان می‌دهد و بقیه مسیرها را زیر «مسیرهای دیگر» فهرست می‌کند.',
            'وضعیت شفاف: PancakeSwap، STON.fi، DeDust و Jupiter فعال‌اند. مسیرهای 0x و Rango با پیکربندی کلیدهای ارائه‌دهنده‌شان روشن می‌شوند؛ تا وقتی مسیری فعال نشده، ویجت به‌جای ساختن نرخ، اعلام می‌کند برای آن جفت مسیری در دسترس نیست. ارائه‌دهنده‌ای که روی قیمت شما نام برده شده، همان است که آن را اجرا می‌کند.',
          ],
        },
        {
          id: 'no-route',
          q: 'چرا ویجت می‌گوید «مسیری پیدا نشد» یا «قیمت‌ها موقتاً در دسترس نیستند»؟',
          a: [
            'چون صراف «بسته شکست می‌خورد» (fail-closed): فقط وقتی نرخ نشان می‌دهد که ارائه‌دهنده‌ای واقعاً برای جفت و مبلغ شما نرخ برگردانده باشد. اگر هیچ ارائه‌دهنده‌ای مسیر نداشته باشد — مثلاً جفت استخر ندارد، مبلغ از توان استخر بزرگ‌تر است، مسیر ارائه‌دهنده هنوز فعال نشده یا ارائه‌دهنده موقتاً در دسترس نیست — ویجت همان را صریح می‌گوید.',
            'هرگز جای خالی را با قیمت میانی، نرخ ذخیره‌شده یا نرخ ساختگی پر نمی‌کند. مبلغ کوچک‌تر یا جفت دیگری را امتحان کنید یا چند لحظه بعد قیمت را تازه کنید.',
          ],
        },
        {
          id: 'fees',
          q: 'در یک سواپ چه کارمزدهایی می‌پردازم؟',
          a: [
            'هر قیمت پیش از امضا هزینه‌هایش را افشا می‌کند. حداکثر سه هزینه وجود دارد:',
            '• کارمزد استخر/صرافی غیرمتمرکز — استخر نقدینگی آن را در دل نرخ تبدیل می‌گیرد (مثلاً ۰٫۲۵٪ در استخرهای PancakeSwap V2). به تأمین‌کنندگان نقدینگی استخر می‌رسد، نه به صراف.\n• کارمزد صراف — ۰٫۲۵٪ (۲۵ واحد پایه) در جفت‌های استاندارد روی مسیرهای کارمزددار، و ۰٪ در جفت‌های KRNT (KRNT/WBNB در زنجیره BNB و جفت‌های جتون KRNT در تون). برخی مسیرها نمی‌توانند کارمزد صراف داشته باشند — PancakeSwap مستقیم در زنجیره BNB و DeDust در تون — و آن قیمت‌ها با برچسب «در این مسیر کارمزد صراف وجود ندارد» مشخص می‌شوند. مسیرهای بین‌زنجیره‌ای کارمزد خود ارائه‌دهنده پل را هم دارند که در خلاصه مسیر نشان داده می‌شود.\n• کارمزد شبکه (گس) — به اعتبارسنج‌های بلاکچین پرداخت می‌شود و جدا از صراف است (پرسش بعدی را ببینید).',
            'خط کارمزد روی قیمت شما درصد دقیق و مبلغ تخمینی همان مسیر را نشان می‌دهد. اگر می‌گوید کارمزد صراف وجود ندارد، واقعاً وجود ندارد.',
          ],
        },
        {
          id: 'gas',
          q: 'کارمزد گس (شبکه) چیست و چرا آن را می‌پردازم؟',
          a: [
            'گس کارمزدی است که بلاکچین برای پردازش و ثبت تراکنش شما می‌گیرد. با کوین بومی شبکه (BNB در زنجیره BNB، ETH در اتریوم، TON در تون، SOL در سولانا) به اعتبارسنج‌های شبکه پرداخت می‌شود — صراف آن را دریافت نمی‌کند.',
            'برای هر تراکنش، از جمله تأییدیه توکن، به موجودی کمی از کوین بومی در کیف پول نیاز دارید. قیمت گس با شلوغی شبکه جابه‌جا می‌شود، پس همان سواپ در زمان‌های شلوغ می‌تواند گران‌تر شود. کیف پول پیش از تأیید، کارمزد شبکه تخمینی را نشان می‌دهد.',
          ],
        },
        {
          id: 'slippage',
          q: 'لغزش قیمت (اسلیپیج) چیست و چطور آن را تنظیم کنم؟',
          a: [
            'لغزش قیمت تفاوت میان قیمت اعلام‌شده هنگام بازبینی سواپ و قیمت هنگام اجرای واقعی روی زنجیره است. قیمت‌ها میان این دو لحظه جابه‌جا می‌شوند، به‌ویژه در استخرهای کم‌عمق. تحمل لغزش شما حداکثر تفاوتی است که می‌پذیرید: اگر قیمت اجرا بدتر از تحمل شما شود، سواپ به‌جای اجرا با قیمت بد، برمی‌گردد (revert).',
            'در صراف تحمل پیش‌فرض ۰٫۵٪ است. آیکن تنظیمات (چرخ‌دنده) در ویجت سواپ را باز کنید تا یک مقدار آماده انتخاب کنید یا مقدار دلخواه تا ۵٪ وارد کنید. هر قیمت «حداقل دریافتی» را نشان می‌دهد — کمترین مقداری که با تحمل شما دریافت می‌کنید. تحمل کمتر از قیمت شما محافظت می‌کند اما در بازارهای سریع یا کم‌عمق احتمال ناموفق شدن را بیشتر می‌کند؛ تحمل بیشتر بیشتر اجرا می‌شود اما می‌تواند با فاصله زیاد از قیمت اعلام‌شده اجرا شود، برای همین ویجت وقتی بالا تنظیم شده باشد هشدار می‌دهد.',
          ],
        },
        {
          id: 'price-impact',
          q: 'اثر بر قیمت چیست؟ چرا برای KRNT بالاست؟',
          a: [
            'اثر بر قیمت یعنی معامله خودتان چقدر قیمت استخر را جابه‌جا می‌کند. استخر قیمت معامله‌ها را از ذخایرش می‌سازد: هرچه معامله شما نسبت به استخر بزرگ‌تر باشد، قیمت میانگین‌تان بدتر می‌شود. این با لغزش قیمت فرق دارد — لغزش، حرکت پس از اعلام قیمت است؛ اثر بر قیمت در خود قیمت لحاظ شده است.',
            'KRNT در استخرهای کوچک معامله می‌شود، برای همین اثر بر قیمت زود دیده می‌شود. استخر KRNT/WBNB در زنجیره BNB کوچک است و استخر جتون KRNT در تون حدود ۱ دلار نقدینگی دارد — جای‌نگه‌دار حضور و مرجع قیمت است، نه بازاری عمیق. صراف این را برچسب می‌زند، پنهان نمی‌کند: اثر بالای ۱٪ برجسته می‌شود، بالای ۵٪ بنر هشدار می‌آید و بالای ۱۵٪ سواپ به تأیید اضافه صریح نیاز دارد. برای KRNT مبلغ‌های کوچک‌تر معمولاً قیمت به‌مراتب بهتری می‌گیرند. صراف هیچ قیمت یا سطح نقدینگی‌ای برای KRNT وعده نمی‌دهد.',
          ],
        },
        {
          id: 'how-to-swap',
          q: 'چطور گام‌به‌گام سواپ کنم؟',
          a: [
            '۱. در صفحه اصلی شبکه‌ها و توکن‌های مبدأ/مقصد را انتخاب کنید. KRNT در ابتدای فهرست‌های زنجیره BNB و تون است؛ می‌توانید آدرس قرارداد را هم برای وارد کردن توکن بچسبانید (اول آن را بررسی کنید — بخش امنیت را ببینید).\n۲. مبلغ را وارد کنید. ویجت مسیرهای زنده را می‌گیرد و نرخ، اثر بر قیمت، حداقل دریافتی، کارمزد شبکه و کارمزد صراف را نشان می‌دهد — پیش از اتصال یا امضای هر چیز.\n۳. کیف پول همان خانواده شبکه (EVM، TON Connect یا سولانا) را وصل کنید. اگر تأییدیه توکن لازم باشد، فقط به اندازه مبلغ دقیق سواپ درخواست می‌شود.\n۴. قیمت را بازبینی و در کیف پول تأیید کنید. قیمت‌ها پس از چند ثانیه منقضی می‌شوند؛ اگر منقضی شد، تازه کنید و پیش از امضا عددهای جدید را بازبینی کنید.\n۵. پس از اجرا، با لینک کاوشگر تراکنش را روی زنجیره بررسی کنید.',
            'برای سواپ بین‌زنجیره‌ای شبکه مبدأ و مقصد متفاوت انتخاب کنید؛ تحویل ممکن است چند دقیقه طول بکشد و در چند گام تسویه می‌شود. برای مقصد بیت‌کوین یا ترون، هنگام درخواست آدرس گیرنده را بچسبانید. مسیرهای بین‌زنجیره‌ای با کلید ارائه‌دهنده Rango فعال می‌شوند — اگر ویجت برای جفت بین‌زنجیره‌ای مسیری گزارش نکند، آن مسیر هنوز فعال نشده است.',
          ],
          links: [{ label: 'باز کردن صفحه سواپ', href: '/' }],
        },
        {
          id: 'swap-failed',
          q: 'چرا سواپ من ناموفق شد، منقضی شد یا کمتر از مبلغ اعلام‌شده رسید؟',
          a: [
            'علت‌های رایج:\n• قیمت منقضی شد — قیمت‌ها زنده‌اند، پس هر قیمت فقط چند ثانیه معتبر است. تازه کنید و قیمت جدید را بازبینی کنید.\n• لغزش از تحمل گذشت — قیمت پیش از اجرا از تحمل شما فراتر رفت، پس سواپ برای محافظت از شما برگشت. وجوه در کیف پولتان می‌ماند (کارمزد شبکه تراکنش ناموفق همچنان خرج می‌شود).\n• کوین بومی برای گس کافی نیست — BNB، ETH، TON یا SOL را به اندازه نیاز شارژ کنید.\n• تأییدیه کامل نشد — برخی توکن‌ها پیش از خود سواپ به یک تراکنش تأییدیه یک‌باره نیاز دارند.\n• استخر برای این حجم کم‌عمق است — مسیر ناپدید می‌شود یا اثر بر قیمت شدید می‌شود؛ مبلغ کوچک‌تری را امتحان کنید.',
            'دریافت کمی کمتر از تخمین اصلی وقتی قیمت در محدوده تحمل شما جابه‌جا شود طبیعی است؛ هرگز کمتر از «حداقل دریافتی» روی قیمتی که امضا کردید دریافت نمی‌کنید.',
          ],
        },
      ],
    },
    {
      id: 'wallets',
      title: 'کیف پول',
      items: [
        {
          id: 'which-wallets',
          q: 'چه کیف پول‌هایی را می‌توانم وصل کنم؟',
          a: [
            'صراف سه خانواده کیف پول را وصل می‌کند و چند خانواده می‌توانند هم‌زمان وصل بمانند:\n• EVM (زنجیره BNB، اتریوم و دیگر شبکه‌های EVM) — کیف پول‌های افزونه مرورگر و موبایل مانند متامسک و تراست ولت، دیگر کیف پول‌های سازگار با WalletConnect و کیف پول‌های سخت‌افزاری از طریق برنامه‌های همراه‌شان.\n• تون — کیف پول‌ها از طریق TON Connect، مانند Tonkeeper و کیف پول تلگرام.\n• سولانا — Phantom و Solflare.',
            'از دکمه کیف پول در سربرگ یا دکمه اتصال داخل صفحه‌های سواپ، نقدینگی و ساخت توکن استفاده کنید. برچسب سربرگ نشان می‌دهد کدام کیف پول و شبکه فعال است و امکان تغییر شبکه یا قطع اتصال را می‌دهد.',
          ],
        },
        {
          id: 'wallet-wont-connect',
          q: 'کیف پولم وصل نمی‌شود. چه کار کنم؟',
          a: [
            'این‌ها را به ترتیب امتحان کنید:\n۱. مطمئن شوید کیف پول نصب و باز (آنلاک) است و درخواست اتصال را داخل برنامه یا افزونه کیف پول تأیید کنید — درخواست گاهی پشت پنجره یا اعلان دیگری منتظر می‌ماند.\n۲. شبکه را بررسی کنید: برای سواپ EVM کیف پول باید روی همان شبکه‌ای باشد که انتخاب کرده‌اید. صراف وقتی متفاوت باشند دکمه «تغییر شبکه» را پیشنهاد می‌کند.\n۳. در موبایل، sarraff.in را داخل مرورگر داخلی کیف پولتان باز کنید یا از کد QR ‏WalletConnect از مرورگر دسکتاپ استفاده کنید.\n۴. سایت را در فهرست سایت‌های متصل کیف پول قطع کنید، صفحه را تازه کنید و دوباره وصل شوید.\n۵. کیف پول دومی از همان خانواده را امتحان کنید تا مشکل سمت کیف پول مشخص شود.',
            'اتصال فقط آدرس عمومی شما را به اشتراک می‌گذارد. اگر صفحه یا شخصی از شما خواست با وارد کردن عبارت بازیابی کیف پول را «تأیید» کنید، آن را ببندید — همیشه کلاهبرداری است.',
          ],
        },
        {
          id: 'wallet-safety',
          q: 'آیا اتصال کیف پول امن است؟ چه چیزی را هرگز نباید به اشتراک بگذارم؟',
          a: [
            'اتصال فقط آدرس عمومی شما را به اشتراک می‌گذارد تا سایت بتواند موجودی‌ها را بخواند و تراکنش آماده کند. هیچ چیز جابه‌جا نمی‌شود تا وقتی در کیف پول تراکنشی را امضا کنید و کیف پول نشان می‌دهد چه چیزی را امضا می‌کنید.',
            'عبارت بازیابی یا کلید خصوصی را هرگز با هیچ‌کس به اشتراک نگذارید — نه با صراف، نه با پشتیبانی، نه در فرم یا چت. هرکس آن‌ها را داشته باشد کنترل کامل وجوه شما را دارد و هیچ سرویس مشروعی به آن‌ها نیاز ندارد. پیش از امضا، مبلغ‌ها و قرارداد را در تأییدیه کیف پول بررسی کنید؛ اگر شک دارید، رد کنید و دوباره بررسی کنید. برای مبلغ‌های بزرگ، کیف پول سخت‌افزاری و یک تراکنش آزمایشی کوچک را در نظر بگیرید.',
          ],
        },
      ],
    },
    {
      id: 'liquidity',
      title: 'نقدینگی',
      items: [
        {
          id: 'add-liquidity',
          q: 'چطور نقدینگی اضافه کنم؟',
          a: [
            'صفحه نقدینگی را باز کنید، شبکه و جفت توکن را انتخاب کنید و برای هر دو توکن مبلغ وارد کنید. اگر استخر آن جفت وجود داشته باشد، مبلغ دوم از نسبت فعلی استخر پیروی می‌کند و صفحه ذخایر استخر، نرخ، سهم تخمینی شما از استخر و توکن‌های LP و حداقل مبلغ‌ها پس از لغزش را نشان می‌دهد. اگر استخری نباشد، سپرده شما آن را می‌سازد (اول هشدار پرسش ریسک‌ها را بخوانید).',
            'کیف پول را وصل کنید، در صورت درخواست توکن‌ها را تأیید کنید (به اندازه دقیق)، سپرده را در کیف پول تأیید کنید و موقعیت LP شما زیر «نقدینگی من» ظاهر می‌شود. نقدینگی EVM روی PancakeSwap V2 و نقدینگی تون روی STON.fi v2 کار می‌کند. هر گام در کیف پول شما امضا می‌شود — صراف هرگز حضانت توکن‌های سپرده‌شده را نمی‌گیرد؛ آن‌ها در قراردادهای استخر قرار می‌گیرند.',
          ],
          links: [{ label: 'باز کردن صفحه نقدینگی', href: '/liquidity/' }],
        },
        {
          id: 'liquidity-fees',
          q: 'تأمین نقدینگی چقدر هزینه دارد و کارمزد استخر چطور کار می‌کند؟',
          a: [
            'صراف روی عملیات نقدینگی هیچ کارمزدی نمی‌گیرد — کارمزد پلتفرم ۰٪ است. گس شبکه تراکنش‌های سپرده و برداشت را می‌پردازید و سازوکار خود استخر اعمال می‌شود:',
            '• استخرهای PancakeSwap V2 روی هر سواپ ۰٫۲۵٪ کارمزد می‌گیرند. کارمزد در استخر می‌ماند، پس سهم شما از استخر با انجام معامله‌ها رشد می‌کند؛ سهم خود از کارمزدهای انباشته را هنگام برداشت دریافت می‌کنید.\n• استخرهای STON.fi کارمزد سواپی می‌گیرند که خود استخر تعیین می‌کند و در جزئیات استخر به‌عنوان کارمزد LP نشان داده می‌شود؛ کارمزدها به استخر اضافه و به نسبت سهم استخر تقسیم می‌شوند.',
            'میزان درآمد به حجم معاملات و سهم شما از استخر بستگی دارد. درآمد تضمین‌شده نیست و ارزش موقعیت شما می‌تواند کم یا زیاد شود.',
          ],
        },
        {
          id: 'liquidity-risks',
          q: 'ریسک‌های تأمین نقدینگی چیست؟',
          a: [
            'پیش از سپرده این‌ها را بخوانید — صفحه نقدینگی هم آن‌ها را نشان می‌دهد و تأیید شما را می‌خواهد:\n• ضرر ناپایدار (Impermanent Loss) — وقتی نسبت قیمت دو توکن جابه‌جا شود، ارزش موقعیت شما می‌تواند از نگه‌داشتن ساده هر دو توکن کمتر شود. کارمزدهای استخر ممکن است اختلاف را جبران کنند یا نکنند. وقتی با نسبت جابه‌جاشده برداشت کنید، ضرر دائمی می‌شود.\n• ریسک قرارداد هوشمند — توکن‌های شما در قراردادهای استخر قرار می‌گیرند (PancakeSwap V2 روی شبکه‌های EVM و STON.fi v2 روی تون). باگ یا سوءاستفاده در آن قراردادها می‌تواند وجوه سپرده‌شده را به خطر بیندازد. صراف فقط یک رابط است.\n• ریسک قیمت استخر جدید — اولین سپرده در استخر جدید، قیمت شروع را از نسبتی که وارد می‌کنید تعیین می‌کند. اگر آن قیمت از بازار دور باشد، معامله‌گران می‌توانند بلافاصله از اختلاف به ضرر استخر سود ببرند.\n• ریسک توکن — توکنی در جفت می‌تواند ارزش از دست بدهد، بی‌نقدینگی باشد یا توکن کلاهبرداری با نام کپی‌شده از آب دربیاید. پیش از سپرده هر دو قرارداد توکن را بررسی کنید.',
            'فقط نقدینگی‌ای بدهید که توان نوسانش را دارید و کوچک شروع کنید.',
          ],
        },
        {
          id: 'remove-liquidity',
          q: 'چطور نقدینگی‌ام را ببینم و برداشت کنم؟',
          a: [
            'در صفحه نقدینگی کیف پول را وصل کنید: «نقدینگی من» موقعیت‌های شما روی شبکه انتخاب‌شده را با سهم استخر، موجودی توکن LP و مقدار توکن‌های زیرین فهرست می‌کند. «برداشت» را انتخاب کنید، مقدار برداشت (درصدی از موقعیت) را برگزینید و مبلغ‌های تخمینی و حداقل دریافتی پس از لغزش را بررسی کنید.',
            'در کیف پول تأیید کنید. توکن‌های LP شما سوزانده می‌شوند و توکن‌های زیرین با نسبت استخر در لحظه اجرا به کیف پولتان برمی‌گردند — در تون با STON.fi اگر نسبت جابه‌جا شود مبلغ دریافتی می‌تواند با تخمین فرق کند و در شبکه‌های EVM سمت رپ‌شده (مثلاً WBNB) باز می‌شود تا کوین بومی را دریافت کنید. هر وقت بخواهید می‌توانید برداشت کنید؛ صراف هیچ قفل زمانی‌ای تحمیل نمی‌کند.',
          ],
          links: [{ label: 'باز کردن صفحه نقدینگی', href: '/liquidity/' }],
        },
        {
          id: 'liquidity-networks',
          q: 'نقدینگی روی چه شبکه‌هایی در دسترس است؟',
          a: [
            'نقدینگی EVM از PancakeSwap V2 استفاده می‌کند و روی زنجیره BNB، اتریوم، آربیتروم و بیس در دسترس است. PancakeSwap V2 روی پالیگان، آپتیمیسم و آوالانچ استقرار ندارد، پس صفحه نقدینگی آن شبکه‌ها را «هنوز در دسترس نیست» نشان می‌دهد، نه اینکه وانمود کند هست.',
            'نقدینگی تون روی STON.fi v2 کار می‌کند. عملیات استخر سولانا هنوز روی صراف فعال نیست — صفحه سولانا را «به‌زودی» نشان می‌دهد؛ سواپ سولانا از صفحه اصلی همین حالا کار می‌کند.',
          ],
        },
      ],
    },
    {
      id: 'minting',
      title: 'ساخت توکن شما',
      items: [
        {
          id: 'what-can-i-mint',
          q: 'در صفحه ساخت توکن چه چیزی می‌توانم بسازم؟',
          a: [
            'می‌توانید توکن خودتان را با کیف پول خودتان در سه خانواده بسازید:\n• شبکه‌های EVM — توکن استاندارد ERC-20 از قالب منتشرشده صراف. نام، نماد، اعشار و عرضه اولیه را انتخاب می‌کنید و اینکه مالک بعداً بتواند بیشتر ضرب کند و دارنده‌ها بتوانند توکن خودشان را بسوزانند. سورس کامل قالب منتشر شده تا هرکس بتواند قرارداد مستقرشده را در کاوشگر بلاکچین با آن تطبیق دهد.\n• تون — جتون با مینتر استاندارد TEP-74: همان جفت کد مینتر و کیف پولی که جتون زنده KRNT را اجرا می‌کند. کیف پول شما ادمین جتون می‌شود و عرضه اولیه به کیف پول جتون شما ضرب می‌شود.\n• سولانا — توکن SPL با فراداده Metaplex (نام و نماد روی زنجیره). اختیار ضرب نزد کیف پول شما می‌ماند تا بعداً بیشتر ضرب کنید یا آن را لغو کنید؛ اختیار فریز وجود ندارد و فراداده قابل تغییر می‌ماند تا بعداً تصویر یا URI اضافه کنید.',
            'روند این است: فرم ← بازبینی پارامترهای دقیق ← امضای کیف پول. پارامترها دائمی‌اند: نام، نماد، اعشار و تنظیمات ضرب/سوزاندن پس از استقرار قابل تغییر نیستند.',
          ],
          links: [{ label: 'باز کردن صفحه ساخت توکن', href: '/minting/' }],
        },
        {
          id: 'mint-cost',
          q: 'ساخت توکن چقدر هزینه دارد؟',
          a: [
            'فقط هزینه‌های شبکه را می‌پردازید — صراف کارمزد ساخت توکن نمی‌گیرد:\n• EVM — تراکنش استقرار حدود ۸۵۰٬۰۰۰ گس هزینه دارد که با کوین بومی شبکه پرداخت می‌شود. کیف پول پیش از امضا کارمزد دقیق شبکه را نشان می‌دهد.\n• تون — پیام استقرار ۰٫۲۵ تون برای ذخیره‌سازی قرارداد و کارمزد حمل می‌کند؛ تون مصرف‌نشده به کیف پول شما برمی‌گردد.\n• سولانا — اجاره حساب‌های مینت، توکن و فراداده (در مجموع حدود ۰٫۰۰۳ سول) به‌علاوه کارمزد تراکنش، که کیف پول پیش از امضا نشان می‌دهد.',
            'اول آزمایش کنید: یک بار با عرضه بسیار کم مستقر کنید، توکن را در کیف پول و کاوشگر بررسی کنید، بعد توکن اصلی را بسازید.',
          ],
        },
        {
          id: 'after-mint',
          q: 'پس از ساخت توکن مالک چه چیزی هستم؟ آیا ساخت توکن به آن قیمت یا نقدینگی می‌دهد؟',
          a: [
            'مالک خود توکن هستید: نشانی قرارداد یا مینت، تمام عرضه اولیه در کیف پولتان و حقوق مالک/ادمین استاندارد (مثلاً مالک ERC-20، ادمین جتون یا اختیار ضرب سولانا). آن کیف پول و عبارت بازیابی‌اش را امن نگه دارید — هرکس آن‌ها را داشته باشد کنترل توکن را دارد و صراف نمی‌تواند آن‌ها را برای شما بازیابی کند.',
            'ساخت توکن ارزش، قیمت، نقدینگی یا خریدار ایجاد نمی‌کند و صراف توکن شما را هیچ‌جا فهرست نمی‌کند. برای قابل معامله شدن باید خودتان در صفحه نقدینگی استخر بسازید و نقدینگی بدهید؛ نسبت اولین سپرده قیمت شروع را تعیین می‌کند، پس آن را با دقت بررسی کنید. هیچ‌کدام از محتوای صفحه ساخت توکن توصیه مالی نیست.',
          ],
          links: [
            { label: 'باز کردن صفحه ساخت توکن', href: '/minting/' },
            { label: 'باز کردن صفحه نقدینگی', href: '/liquidity/' },
          ],
        },
      ],
    },
    {
      id: 'safety',
      title: 'امنیت، زبان‌ها و پشتیبانی',
      items: [
        {
          id: 'scams',
          q: 'چطور از توکن‌های کلاهبرداری و سایت‌های جعلی صراف دوری کنم؟',
          a: [
            `• پیش از وارد کردن یا معامله هر توکن، قرارداد آن را حرف‌به‌حرف با یک منبع رسمی تطبیق دهید. توکن‌های کلاهبرداری نام و لوگوی واقعی‌ها را کپی می‌کنند؛ صراف وقتی توکن در فهرست منتخبش نباشد هشدار می‌دهد، اما بررسی بر عهده شماست. قراردادهای رسمی KRNT این‌ها هستند: ${KRNT_BNB} در زنجیره BNB و ${KRNT_TON} (مستر جتون) در تون.\n• فقط از sarraff.in استفاده کنید — آن را نشانک کنید و نوار نشانی را بررسی کنید. سایت‌های جعلی طراحی را کپی می‌کنند و کیف پول‌هایی را که وصل و امضا می‌کنند خالی می‌کنند.\n• عبارت بازیابی یا کلید خصوصی را هیچ‌جا وارد نکنید. صراف هرگز آن‌ها را نمی‌خواهد و پشتیبانی هم نخواهد خواست.\n• هر تأییدیه کیف پول را بخوانید: مبلغ‌ها، توکن و قرارداد. اگر چیزی با قیمتی که بازبینی کردید فرق دارد، رد کنید.\n• برای هر توکن، استخر یا کیف پول جدید با تراکنش آزمایشی کوچک شروع کنید.`,
          ],
        },
        {
          id: 'audit',
          q: 'آیا صراف حسابرسی شده است؟',
          a: [
            'صراف یک رابط است: سواپ‌ها از طریق قراردادهای عمومی ارائه‌دهندگانی اجرا می‌شوند که روی قیمت شما نام برده شده‌اند (PancakeSwap، STON.fi، DeDust، Jupiter و تجمیع‌کننده‌ها)، نقدینگی در قراردادهای استخر PancakeSwap V2 / STON.fi v2 قرار می‌گیرد و توکن‌های ساخته‌شده از قالب منتشرشده ERC-20، مینتر استاندارد جتون TEP-74 یا برنامه SPL Token استفاده می‌کنند.',
            'هنوز حسابرسی شخص ثالثی برای قراردادها یا قالب خود صراف منتشر نشده است، پس آن را واقعیتی آشکار بدانید، نه پنهان: پیش از معامله نشانی توکن و قرارداد را بررسی کنید، سورس قالب را در کاوشگر ببینید و تراکنش‌های اول را کوچک بگیرید. صراف در هیچ مقطعی وجوه یا کلیدهای شما را نگه نمی‌دارد.',
          ],
        },
        {
          id: 'languages',
          q: 'صراف از چه زبان‌ها و پوسته‌هایی پشتیبانی می‌کند؟',
          a: [
            'رابط و همین پرسش‌ها به انگلیسی، فارسی (کاملاً راست‌به‌چپ) و روسی در دسترس‌اند. از انتخابگر EN / فا / RU بالای صفحه استفاده کنید یا مستقیم به /faq/، /fa/faq/ و /ru/faq/ بروید. مقالات هم به همین سه زبان منتشر می‌شوند.',
            'دکمه خورشید/ماه میان پوسته روشن و تیره جابه‌جا می‌شود. انتخاب زبان و پوسته روی دستگاه شما ذخیره می‌شود.',
          ],
          links: [{ label: 'خواندن مقالات', href: '/fa/articles/' }],
        },
        {
          id: 'support',
          q: 'چطور پشتیبانی بگیرم؟',
          a: [
            'از همین پرسش‌ها و بخش مقالات شروع کنید — بیشتر پرسش‌های سواپ، کیف پول و نقدینگی آنجا پاسخ داده شده‌اند. اگر باز هم کمک خواستید، به support@krnt.in ایمیل بزنید یا در تلگرام با جامعه کارنت در تماس باشید (@krntcoin).',
            'شبکه، نشانی عمومی کیف پول، هش تراکنش و اگر دارید تصویر خطا را بفرستید — همین برای ردیابی روی زنجیره کافی است. هرگز عبارت بازیابی یا کلید خصوصی نفرستید؛ پشتیبانی هرگز آن‌ها را نمی‌خواهد و هرکس بخواهد پشتیبانی نیست.',
          ],
          links: [
            { label: 'ایمیل به support@krnt.in', href: 'mailto:support@krnt.in' },
            { label: 'تلگرام: @krntcoin', href: 'https://t.me/krntcoin' },
            { label: 'خواندن مقالات', href: '/fa/articles/' },
          ],
        },
      ],
    },
  ],
};

const ru: FaqContent = {
  title: 'Частые вопросы',
  lead: 'Как работает Sarraff — обмены, комиссии, кошельки, ликвидность и создание токенов на некастодиальной DEX, простым языком.',
  homeLabel: 'Главная',
  metaTitle: 'Вопросы — DEX Sarraff: обмены, комиссии, ликвидность и создание токенов',
  metaDescription:
    'Вопросы о Sarraff: как работает некастодиальная DEX — сети и провайдеры котировок, стандартная комиссия 0,25% и 0% на парах KRNT, проскальзывание и влияние на цену, подключение кошелька, риски ликвидности PancakeSwap V2 и STON.fi и создание собственного токена ERC-20, джеттона TON или SPL Solana.',
  sections: [
    {
      id: 'basics',
      title: 'Основы',
      items: [
        {
          id: 'what-is-sarraff',
          q: 'Что такое Sarraff?',
          a: [
            'Sarraff — финтех-медиа и бренд криптообразования в экосистеме KARNET с некастодиальным интерфейсом децентрализованной биржи (DEX) на sarraff.in. На Sarraff можно обменивать токены в нескольких блокчейнах, добавлять ликвидность в пулы DEX и создавать собственный токен — всегда напрямую из своего кошелька.',
            'Sarraff — интерфейс, а не банк и не брокер: она никогда не хранит ваши средства, а каждая транзакция подписывается вами в кошельке и рассчитывается в блокчейне. Материалы Sarraff носят образовательный характер и не являются финансовой рекомендацией.',
          ],
        },
        {
          id: 'dex-vs-cex',
          q: 'Что такое децентрализованная биржа (DEX) и чем она отличается от централизованной (CEX)?',
          a: [
            'Децентрализованная биржа (DEX) — площадка, где сделки исполняются через смарт-контракты и пулы ликвидности в блокчейне, напрямую между вашим кошельком и пулом. Никакого корпоративного счёта посередине нет: вы сохраняете контроль над активами до, во время и после сделки.',
            'Централизованная биржа (CEX), такая как Binance или Coinbase, хранит ваши средства на своих счетах и сводит сделки в своём внутреннем реестре. Это может быть удобно, но вы зависите от компании, которая хранит и выпускает ваши активы. На DEX, такой как Sarraff, расчёт происходит в блокчейне и публично, и никто не может заморозить или переместить ваши средства за вас — а значит, никто не сможет и восстановить их, если вы потеряете ключи.',
          ],
        },
        {
          id: 'custody',
          q: 'Хранит ли Sarraff мои средства или ключи?',
          a: [
            'Нет. Sarraff некастодиальна. Ваши токены остаются в кошельке до момента, когда подписанная вами транзакция исполняется в блокчейне, а результат сделки смарт-контракт возвращает в ваш кошелёк.',
            'Ваши приватные ключи и сид-фраза никогда не покидают кошелёк. Sarraff не может их увидеть, не может перемещать ваши средства и никогда их не попросит. Если кто-то, называясь поддержкой Sarraff, просит сид-фразу или приватный ключ, это мошенничество.',
          ],
        },
        {
          id: 'networks',
          q: 'Какие сети можно использовать на Sarraff?',
          a: [
            'Для обменов в селекторе сетей перечислены BNB Chain, Ethereum, Polygon, Arbitrum, Base, Optimism, Avalanche, TON и Solana. Bitcoin и Tron доступны как межсетевые назначения: вы вставляете адрес получателя BTC или TRX, и обмен завершается там, без подключения кошелька Bitcoin или Tron.',
            'Какие маршруты действительно возвращают котировку, зависит от провайдеров каждой сети (см. следующий вопрос). У ликвидности и создания токенов свои списки сетей — они приведены в соответствующих разделах ниже.',
          ],
        },
      ],
    },
    {
      id: 'swapping',
      title: 'Обмен и комиссии',
      items: [
        {
          id: 'providers',
          q: 'От каких бирж и провайдеров приходят котировки Sarraff?',
          a: [
            'Sarraff агрегирует живые котировки нескольких провайдеров и показывает имя провайдера на каждой котировке: PancakeSwap (напрямую, BNB Chain), STON.fi и DeDust (TON), Jupiter (Solana), 0x (сети EVM) и Rango (межсетевые маршруты). Когда несколько провайдеров возвращают маршрут, виджет сначала показывает лучший чистый результат, а остальные маршруты перечисляет в «Других маршрутах».',
            'Честный статус: PancakeSwap, STON.fi, DeDust и Jupiter активны. Маршруты 0x и Rango включатся по мере настройки их ключей провайдера; пока маршрут не активен, виджет сообщает, что маршрута для этой пары нет, а не выдумывает курс. Провайдер, названный в вашей котировке, — всегда тот, кто её исполнит.',
          ],
        },
        {
          id: 'no-route',
          q: 'Почему виджет говорит «Маршрут не найден» или «Котировки временно недоступны»?',
          a: [
            'Потому что Sarraff работает по принципу fail-closed: курс показывается только тогда, когда провайдер действительно вернул его для вашей пары и суммы. Если ни у одного провайдера нет маршрута — например, у пары нет пула, сумма больше, чем пул может обслужить, маршрут провайдера ещё не активен или провайдер временно недоступен, — виджет прямо об этом говорит.',
            'Он никогда не заполняет пробел среднерыночной ценой, кэшированным курсом или выдуманным запасным вариантом. Попробуйте меньшую сумму, другую пару или обновите котировку через несколько мгновений.',
          ],
        },
        {
          id: 'fees',
          q: 'Какие комиссии я плачу при обмене?',
          a: [
            'Каждая котировка раскрывает свои издержки до подписания. Их до трёх:',
            '• Комиссия пула/DEX — взимается пулом ликвидности внутри обменного курса (например, 0,25% в пулах PancakeSwap V2). Она идёт поставщикам ликвидности пула, а не Sarraff.\n• Комиссия Sarraff — 0,25% (25 базисных пунктов) на стандартных парах на маршрутах с комиссией и 0% на парах KRNT (KRNT/WBNB в BNB Chain и пары джеттона KRNT в TON). Некоторые маршруты не могут нести комиссию Sarraff — PancakeSwap напрямую в BNB Chain и DeDust в TON — и такие котировки помечены «На этом маршруте нет комиссии Sarraff». Межсетевые маршруты также включают собственную комиссию провайдера моста, показанную в сводке маршрута.\n• Сетевая комиссия (газ) — платится валидаторам блокчейна, отдельно от Sarraff (см. следующий вопрос).',
            'Строка комиссии в вашей котировке показывает точный процент и оценочную сумму именно для этого маршрута. Если там сказано, что комиссии Sarraff нет, её действительно нет.',
          ],
        },
        {
          id: 'gas',
          q: 'Что такое комиссии за газ (сетевые) и почему их нужно платить?',
          a: [
            'Газ — плата, которую блокчейн взимает за обработку и запись вашей транзакции. Она платится валидаторам сети в её нативной монете (BNB в BNB Chain, ETH в Ethereum, TON в TON, SOL в Solana) — Sarraff её не получает.',
            'Для каждой транзакции, включая разрешения токенов, на кошельке нужен небольшой баланс нативной монеты. Цены газа движутся вместе с загрузкой сети, поэтому один и тот же обмен в оживлённое время может стоить дороже. Кошелёк показывает оценочную сетевую комиссию до подтверждения.',
          ],
        },
        {
          id: 'slippage',
          q: 'Что такое проскальзывание и как его настроить?',
          a: [
            'Проскальзывание — разница между ценой, котируемой при проверке обмена, и ценой в момент фактического исполнения транзакции в блокчейне. Цены движутся между этими моментами, особенно в тонких пулах. Ваш допуск проскальзывания — максимальная разница, которую вы принимаете: если цена исполнения окажется хуже допуска, обмен откатится, а не исполнится по плохой цене.',
            'На Sarraff допуск по умолчанию — 0,5%. Откройте иконку настроек (шестерёнку) в виджете обмена, чтобы выбрать готовое значение или ввести своё до 5%. Каждая котировка показывает «Минимум к получению» — наименьшее количество при вашем допуске. Меньший допуск защищает цену, но повышает вероятность неудачи на быстрых или тонких рынках; больший допуск исполняется чаще, но может исполниться далеко от котируемой цены, поэтому виджет предупреждает при высоком значении.',
          ],
        },
        {
          id: 'price-impact',
          q: 'Что такое влияние на цену? Почему оно высокое у KRNT?',
          a: [
            'Влияние на цену — насколько ваша собственная сделка двигает цену пула. Пул оценивает сделки из своих резервов: чем больше ваша сделка по сравнению с пулом, тем хуже ваша средняя цена. Это отдельно от проскальзывания — проскальзывание это движение после котировки; влияние на цену встроено в саму котировку.',
            'KRNT торгуется в небольших пулах, поэтому влияние проявляется быстро. Пул KRNT/WBNB в BNB Chain мал, а пул джеттона KRNT в TON держит около $1 ликвидности — это обозначение присутствия и ориентир цены, а не глубокий рынок. Sarraff помечает это, а не скрывает: влияние выше 1% подсвечивается, выше 5% появляется предупреждающий баннер, а выше 15% обмен требует явного дополнительного подтверждения. Для KRNT меньшие суммы обычно получают заметно лучшую цену. Sarraff не обещает никакой цены или уровня ликвидности KRNT.',
          ],
        },
        {
          id: 'how-to-swap',
          q: 'Как сделать обмен, шаг за шагом?',
          a: [
            '1. На главной странице выберите сети и токены отправления/получения. KRNT закреплён в начале списков BNB Chain и TON; можно также вставить адрес контракта, чтобы импортировать токен (сначала проверьте его — см. раздел безопасности).\n2. Введите сумму. Виджет получает живые маршруты и показывает курс, влияние на цену, минимум к получению, сетевую комиссию и комиссию Sarraff — до подключения и подписания.\n3. Подключите кошелёк нужного семейства сетей (EVM, TON Connect или Solana). Если нужно разрешение токена, оно запрашивается только на точную сумму обмена.\n4. Проверьте котировку и подтвердите в кошельке. Котировки истекают через несколько секунд; если ваша истекла, обновите и проверьте новые цифры перед подписанием.\n5. После исполнения проверьте транзакцию по ссылке на обозреватель.',
            'Для межсетевого обмена выберите разные сети отправления и получения; доставка может занять несколько минут и проходит поэтапно. Для назначений Bitcoin или Tron вставьте адрес получателя, когда появится запрос. Межсетевые маршруты активируются с ключом провайдера Rango — если виджет не сообщает маршрута для межсетевой пары, этот маршрут ещё не активен.',
          ],
          links: [{ label: 'Открыть страницу обмена', href: '/' }],
        },
        {
          id: 'swap-failed',
          q: 'Почему мой обмен не удался, истёк или дал меньше котируемой суммы?',
          a: [
            'Частые причины:\n• Котировка истекла — цены живые, поэтому котировка действительна лишь несколько секунд. Обновите и проверьте новую.\n• Превышено проскальзывание — цена ушла за ваш допуск до исполнения, и обмен откатился, чтобы защитить вас. Средства остаются в кошельке (сетевая комиссия неудавшейся транзакции всё равно потрачена).\n• Не хватает нативной монеты на газ — пополните BNB, ETH, TON или SOL.\n• Разрешение не завершено — некоторым токенам перед самим обменом нужна разовая транзакция разрешения.\n• Пул слишком мал для такого объёма — маршрут исчезает или влияние становится экстремальным; попробуйте меньшую сумму.',
            'Получить чуть меньше заголовочной оценки нормально, когда цена движется в пределах вашего допуска; меньше «Минимума к получению» из подписанной вами котировки вы получить не можете.',
          ],
        },
      ],
    },
    {
      id: 'wallets',
      title: 'Кошельки',
      items: [
        {
          id: 'which-wallets',
          q: 'Какие кошельки можно подключить?',
          a: [
            'Sarraff подключает три семейства кошельков, и несколько могут оставаться подключёнными одновременно:\n• EVM (BNB Chain, Ethereum и другие сети EVM) — кошельки-расширения браузера и мобильные кошельки, такие как MetaMask и Trust Wallet, другие кошельки, совместимые с WalletConnect, и аппаратные кошельки через их приложения-компаньоны.\n• TON — кошельки через TON Connect, такие как Tonkeeper и Telegram Wallet.\n• Solana — Phantom и Solflare.',
            'Используйте кнопку кошелька в шапке или кнопку подключения на страницах обмена, ликвидности и создания токенов. Метка в шапке показывает, какой кошелёк и сеть активны, и позволяет переключать сети или отключаться.',
          ],
        },
        {
          id: 'wallet-wont-connect',
          q: 'Мой кошелёк не подключается. Что попробовать?',
          a: [
            'Пройдитесь по списку по порядку:\n1. Убедитесь, что кошелёк установлен и разблокирован, и подтвердите запрос подключения в приложении или расширении кошелька — запрос иногда ждёт за другим окном или уведомлением.\n2. Проверьте сеть: для обменов EVM кошелёк должен быть в выбранной вами сети. Sarraff предлагает кнопку «Переключиться на сеть», когда они различаются.\n3. На мобильном откройте sarraff.in во встроенном браузере кошелька или используйте QR-код WalletConnect из настольного браузера.\n4. Отключите сайт в списке подключённых сайтов кошелька, перезагрузите страницу и подключитесь снова.\n5. Попробуйте второй кошелёк того же семейства, чтобы исключить проблему на стороне кошелька.',
            'Подключение передаёт только ваш публичный адрес. Если страница или человек просит «верифицировать» кошелёк вводом сид-фразы, закройте её — это всегда мошенничество.',
          ],
        },
        {
          id: 'wallet-safety',
          q: 'Безопасно ли подключать кошелёк? Что нельзя сообщать никогда?',
          a: [
            'Подключение передаёт только ваш публичный адрес, чтобы сайт мог читать балансы и готовить транзакции. Ничего не движется, пока вы не подпишете транзакцию в кошельке, а кошелёк показывает, что именно вы подписываете.',
            'Никогда не сообщайте сид-фразу (фразу восстановления) или приватный ключ никому — ни Sarraff, ни поддержке, ни в форме или чате. Кто владеет ими, тот полностью контролирует ваши средства, и ни одному легитимному сервису они не нужны. Перед подписанием проверяйте суммы и контракт в подтверждении кошелька; если сомневаетесь, отклоните и перепроверьте. Для крупных сумм рассмотрите аппаратный кошелёк и сначала маленькую тестовую транзакцию.',
          ],
        },
      ],
    },
    {
      id: 'liquidity',
      title: 'Ликвидность',
      items: [
        {
          id: 'add-liquidity',
          q: 'Как добавить ликвидность?',
          a: [
            'Откройте страницу ликвидности, выберите сеть и пару токенов и введите суммы обоих токенов. Если пул для пары существует, вторая сумма следует текущему соотношению пула, а страница показывает резервы пула, курс, вашу оценочную долю пула и LP-токены, а также минимальные суммы после проскальзывания. Если пула нет, ваш депозит его создаст (сначала прочтите предупреждение в вопросе о рисках).',
            'Подключите кошелёк, при запросе разрешите токены (на точные суммы), подтвердите депозит в кошельке — и ваша LP-позиция появится в «Моей ликвидности». Ликвидность EVM работает на PancakeSwap V2; ликвидность TON — на STON.fi v2. Каждый шаг подписывается в вашем кошельке — Sarraff никогда не принимает депозитные токены на хранение; они находятся в контрактах пула.',
          ],
          links: [{ label: 'Открыть страницу ликвидности', href: '/liquidity/' }],
        },
        {
          id: 'liquidity-fees',
          q: 'Сколько стоит предоставление ликвидности и как работают комиссии пула?',
          a: [
            'Sarraff не взимает комиссию за операции с ликвидностью — комиссия платформы 0%. Вы платите сетевой газ за транзакции депозита и вывода, и действует собственная механика пула:',
            '• Пулы PancakeSwap V2 взимают 0,25% с каждого обмена. Комиссия остаётся в пуле, поэтому ваша доля пула растёт по мере сделок; свою долю накопленных комиссий вы получаете при выводе.\n• Пулы STON.fi взимают комиссию обмена, установленную пулом и показанную как LP-комиссия пула в его деталях; комиссии начисляются пулу и делятся пропорционально доле пула.',
            'Сколько вы заработаете, зависит от объёма торгов и вашей доли пула. Доход не гарантирован, а стоимость вашей позиции может как расти, так и падать.',
          ],
        },
        {
          id: 'liquidity-risks',
          q: 'Каковы риски предоставления ликвидности?',
          a: [
            'Прочтите это перед депозитом — страница ликвидности также показывает риски и просит подтвердить их:\n• Непостоянные потери (impermanent loss) — когда соотношение цен двух токенов движется, ваша позиция может стоить меньше, чем простое удержание обоих токенов. Комиссии пула могут компенсировать разницу, а могут и нет. Потеря становится постоянной, когда вы выводите при сдвинувшемся соотношении.\n• Риск смарт-контракта — ваши токены находятся в контрактах пула (PancakeSwap V2 в сетях EVM, STON.fi v2 в TON). Ошибка или эксплойт в этих контрактах может поставить депозит под угрозу. Sarraff — только интерфейс.\n• Риск цены нового пула — первый депозит в новый пул задаёт его стартовую цену из введённого вами соотношения. Если эта цена далека от рыночной, трейдеры могут сразу заработать на разнице за счёт пула.\n• Риск токена — токен в паре может потерять стоимость, оказаться неликвидным или мошенническим с скопированным названием. Проверяйте оба контракта токенов перед депозитом.',
            'Предоставляйте только ту ликвидность, колебания которой можете себе позволить, и начинайте с малого.',
          ],
        },
        {
          id: 'remove-liquidity',
          q: 'Как посмотреть и вывести мою ликвидность?',
          a: [
            'Подключите кошелёк на странице ликвидности: «Моя ликвидность» перечисляет ваши позиции в выбранной сети с долей пула, балансом LP-токенов и количествами базовых токенов. Выберите «Вывести», укажите, сколько вывести (процент позиции), и проверьте оценочные суммы и минимум к получению после проскальзывания.',
            'Подтвердите в кошельке. Ваши LP-токены сжигаются, а базовые токены возвращаются в кошелёк по соотношению пула на момент исполнения — в TON через STON.fi полученные суммы могут отличаться от оценки, если соотношение сдвинется, а в сетях EVM обёрнутая сторона (например, WBNB) разворачивается, и вы получаете нативную монету. Выводить можно в любое время; Sarraff не налагает блокировок.',
          ],
          links: [{ label: 'Открыть страницу ликвидности', href: '/liquidity/' }],
        },
        {
          id: 'liquidity-networks',
          q: 'В каких сетях доступна ликвидность?',
          a: [
            'Ликвидность EVM использует PancakeSwap V2 и доступна в BNB Chain, Ethereum, Arbitrum и Base. У PancakeSwap V2 нет развёртывания в Polygon, Optimism и Avalanche, поэтому страница ликвидности честно показывает эти сети как пока недоступные.',
            'Ликвидность TON работает на STON.fi v2. Операции с пулами Solana на Sarraff пока не запущены — страница помечает Solana как «скоро»; обмены Solana уже работают с главной страницы.',
          ],
        },
      ],
    },
    {
      id: 'minting',
      title: 'Создание вашего токена',
      items: [
        {
          id: 'what-can-i-mint',
          q: 'Что можно создать на странице создания токенов?',
          a: [
            'Вы можете создать собственный токен своим кошельком в трёх семействах:\n• Сети EVM — стандартный токен ERC-20 из опубликованного шаблона Sarraff. Вы выбираете название, символ, десятичные знаки и начальную эмиссию, а также сможет ли владелец выпускать ещё и смогут ли держатели сжигать свои токены. Полный исходный код шаблона опубликован, поэтому любой может сверить развёрнутый контракт с ним в обозревателе блокчейна.\n• TON — джеттон со стандартным минтером TEP-74: та же пара кода минтера и кошелька, что работает у живого джеттона KRNT. Ваш кошелёк становится администратором джеттона, а начальная эмиссия выпускается на ваш джеттон-кошелёк.\n• Solana — токен SPL с метаданными Metaplex (название и символ в блокчейне). Право выпуска остаётся у вашего кошелька: можно выпустить ещё или отозвать его; права заморозки нет, а метаданные остаются изменяемыми, чтобы позже добавить изображение или URI.',
            'Поток: форма → проверка точных параметров → подпись кошелька. Параметры неизменны: название, символ, десятичные знаки и настройки выпуска/сжигания нельзя изменить после развёртывания.',
          ],
          links: [{ label: 'Открыть страницу создания токенов', href: '/minting/' }],
        },
        {
          id: 'mint-cost',
          q: 'Сколько стоит создание токена?',
          a: [
            'Вы платите только сетевые издержки — Sarraff не взимает комиссию за создание:\n• EVM — транзакция развёртывания стоит около 850 000 газа и платится нативной монетой сети. Кошелёк показывает точную сетевую комиссию до подписания.\n• TON — сообщение развёртывания несёт 0,25 TON на хранение контракта и комиссии; неиспользованный TON вернётся на ваш кошелёк.\n• Solana — аренда аккаунтов выпуска, токена и метаданных (в сумме примерно 0,003 SOL) плюс комиссия транзакции, которую кошелёк показывает до подписания.',
            'Сначала протестируйте: разверните один токен с крошечной эмиссией, проверьте его в кошельке и обозревателе, затем разверните настоящий.',
          ],
        },
        {
          id: 'after-mint',
          q: 'Чем я владею после создания? Даёт ли создание токену цену или ликвидность?',
          a: [
            'Вы владеете самим токеном: адресом контракта или выпуска, всей начальной эмиссией на своём кошельке и правами владельца/администратора стандарта (например, владелец ERC-20, администратор джеттона или право выпуска Solana). Храните этот кошелёк и его сид-фразу в безопасности — кто владеет ими, тот контролирует токен, а Sarraff не сможет восстановить их за вас.',
            'Создание не создаёт ценности, цены, ликвидности или покупателей, и Sarraff не размещает ваш токен нигде. Чтобы он стал торгуемым, вы должны сами создать пул и добавить ликвидность на странице ликвидности; соотношение первого депозита задаёт стартовую цену, поэтому проверяйте его внимательно. Ничто на странице создания токенов не является финансовой рекомендацией.',
          ],
          links: [
            { label: 'Открыть страницу создания токенов', href: '/minting/' },
            { label: 'Открыть страницу ликвидности', href: '/liquidity/' },
          ],
        },
      ],
    },
    {
      id: 'safety',
      title: 'Безопасность, языки и поддержка',
      items: [
        {
          id: 'scams',
          q: 'Как избежать мошеннических токенов и поддельных сайтов Sarraff?',
          a: [
            `• Перед импортом или торговлей сверяйте контракты токенов посимвольно с официальным источником. Мошеннические токены копируют названия и логотипы настоящих; Sarraff предупреждает, когда токена нет в её проверенном списке, но проверка остаётся за вами. Официальные контракты KRNT: ${KRNT_BNB} в BNB Chain и ${KRNT_TON} (мастер-контракт джеттона) в TON.\n• Используйте только sarraff.in — добавьте в закладки и проверяйте адресную строку. Поддельные сайты копируют дизайн и опустошают кошельки, которые подключаются и подписывают.\n• Никогда не вводите сид-фразу или приватный ключ нигде. Sarraff никогда их не просит, и поддержка тоже не попросит.\n• Читайте каждое подтверждение кошелька: суммы, токен и контракт. Если что-то отличается от проверенной вами котировки, отклоните.\n• Для любого нового токена, пула или кошелька начинайте с маленькой тестовой транзакции.`,
          ],
        },
        {
          id: 'audit',
          q: 'Проходила ли Sarraff аудит?',
          a: [
            'Sarraff — интерфейс: обмены исполняются через публичные контракты провайдеров, названных в вашей котировке (PancakeSwap, STON.fi, DeDust, Jupiter и агрегаторы), ликвидность находится в контрактах пулов PancakeSwap V2 / STON.fi v2, а созданные токены используют опубликованный шаблон ERC-20, стандартный минтер джеттона TEP-74 или программу SPL Token.',
            'Сторонний аудит собственных контрактов или шаблона Sarraff пока не опубликован, поэтому относитесь к этому как к открытому факту, а не скрытому: проверяйте адреса токенов и контрактов перед сделкой, сверяйте исходный код шаблона в обозревателе и делайте первые транзакции небольшими. Sarraff никогда не хранит ваши средства и ключи.',
          ],
        },
        {
          id: 'languages',
          q: 'Какие языки и темы поддерживает Sarraff?',
          a: [
            'Интерфейс и эти вопросы доступны на английском, персидском (فارسی, полностью справа налево) и русском. Используйте селектор EN / فا / RU вверху страницы или переходите напрямую: /faq/, /fa/faq/ и /ru/faq/. Статьи публикуются на тех же трёх языках.',
            'Переключатель солнце/луна меняет светлую и тёмную темы. Выбор языка и темы сохраняется на вашем устройстве.',
          ],
          links: [{ label: 'Читать статьи', href: '/ru/articles/' }],
        },
        {
          id: 'support',
          q: 'Как получить поддержку?',
          a: [
            'Начните с этих вопросов и раздела статей — большинство вопросов об обменах, кошельках и ликвидности отвечено там. Если помощь всё ещё нужна, напишите на support@krnt.in или обратитесь к сообществу KARNET в Telegram (@krntcoin).',
            'Укажите сеть, ваш публичный адрес кошелька, хэш транзакции и, если есть, скриншот ошибки — этого достаточно, чтобы отследить произошедшее в блокчейне. Никогда не отправляйте сид-фразу или приватный ключ; поддержка никогда их не попросит, а кто просит — не поддержка.',
          ],
          links: [
            { label: 'Написать на support@krnt.in', href: 'mailto:support@krnt.in' },
            { label: 'Telegram: @krntcoin', href: 'https://t.me/krntcoin' },
            { label: 'Читать статьи', href: '/ru/articles/' },
          ],
        },
      ],
    },
  ],
};

export const FAQ: Record<FaqLang, FaqContent> = { en, fa, ru };

export const FAQ_LANGS: FaqLang[] = ['en', 'fa', 'ru'];

export function faqPath(lang: FaqLang): string {
  return lang === 'en' ? '/faq/' : `/${lang}/faq/`;
}

/** FAQPage JSON-LD built from the same content the page renders. */
export function faqLd(lang: FaqLang) {
  const c = FAQ[lang];
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: lang,
    mainEntity: c.sections.flatMap((s) =>
      s.items.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a.join('\n\n'),
        },
      })),
    ),
  };
}
