import type { Lang } from './content';

/**
 * Base FAQ set for the Sarraff swap.
 * Facts are taken from the swap code in this repository and the KARNET knowledge base:
 * - Swaps execute through the PancakeSwap V2 router on BNB Chain
 *   (0x10ED43C718714eb63d5aA57B78B54704E256024E) via swapExactTokensForTokens.
 * - The Sarraff interface takes no fee from a swap: no fee recipient or percentage
 *   exists anywhere in the code. Costs are the pool's built-in liquidity-provider
 *   fee (part of the pool price) and BNB Chain gas.
 * - KRNT BEP-20 contract: 0xA0dcd9f952842E2e2e5E5441CC50007d169AcE5B.
 * - No audit of Sarraff itself is published; the previous "rigorously audited"
 *   wording was removed because it could not be verified.
 */
export const BASE_FAQS: Record<Lang, { question: string; answer: string }[]> = {
  en: [
    {
      question: 'What is a Decentralized Exchange (DEX)?',
      answer:
        'A Decentralized Exchange (DEX) is a peer-to-peer marketplace where cryptocurrency traders make transactions directly with one another. DEXs are non-custodial, meaning a user remains in control of their private keys when transacting on a DEX platform.',
    },
    {
      question: 'How is this DEX different from a Centralized Exchange (CEX)?',
      answer:
        'Unlike Centralized Exchanges (CEXs) like Binance or Coinbase, our DEX does not hold your funds or personal data. All trades are executed via smart contracts directly from your wallet. This provides greater security, privacy, and control over your assets.',
    },
    {
      question: 'What wallet can I use to connect?',
      answer:
        'You can connect to our DEX using any Web3-compatible wallet. We recommend popular wallets such as MetaMask, Trust Wallet, or Ledger for the best experience. Simply click the "Connect Wallet" button to get started.',
    },
    {
      question: 'Does Sarraff charge a swap fee?',
      answer:
        'No. The Sarraff interface takes no fee from your swap — there is no fee recipient or percentage in the swap code. Your trade executes through the PancakeSwap router on BNB Chain, so the costs you pay are the liquidity pool’s built-in provider fee, which is part of the pool price, and the BNB Chain network gas. Always check the final amounts in your wallet before confirming.',
    },
    {
      question: 'What are "gas fees" and why do I have to pay them?',
      answer:
        'Gas fees are transaction fees paid to network validators to process and validate your transaction on the blockchain. These fees are not collected by our DEX but are a fundamental part of the underlying blockchain (e.g., BinanceSmartChain). Fee amounts vary based on network congestion.',
    },
    {
      question: 'Which contracts does the swap use?',
      answer:
        'Swaps run through the PancakeSwap V2 router on BNB Chain (0x10ED43C718714eb63d5aA57B78B54704E256024E) between KRNT (0xA0dcd9f952842E2e2e5E5441CC50007d169AcE5B) and WBNB (0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c). Verify these addresses character for character before approving anything; the team will never ask for your seed phrase.',
    },
    {
      question: 'Is trading on a DEX secure?',
      answer:
        'A DEX keeps your funds in your own wallet, which removes exchange-custody risk — but it does not remove smart-contract or market risk. Sarraff itself has no published third-party audit; swaps execute through the PancakeSwap router contract. Verify contract addresses from official sources, test with a small amount first, and never share your private key or seed phrase with anyone.',
    },
    {
      question: 'How do I start trading?',
      answer:
        '1. Connect your Web3 wallet. 2. Make sure you have the native currency of the blockchain (e.g., BNB) in your wallet for gas fees. 3. Select the tokens you wish to swap. 4. Approve the token interaction (if it’s your first time). 5. Confirm the swap transaction in your wallet.',
    },
  ],
  fa: [
    {
      question: 'صرافی غیرمتمرکز (DEX) چیست؟',
      answer:
        'صرافی غیرمتمرکز یک بازار همتا‌به‌همتاست که در آن معامله‌گران ارز دیجیتال مستقیم با یکدیگر معامله می‌کنند. DEXها غیرحضانتی‌اند؛ یعنی کاربر هنگام معامله کنترل کلیدهای خصوصی خود را حفظ می‌کند.',
    },
    {
      question: 'این DEX چه تفاوتی با صرافی متمرکز (CEX) دارد؟',
      answer:
        'برخلاف صرافی‌های متمرکز مثل بایننس یا کوین‌بیس، DEX ما دارایی یا داده شخصی شما را نگه نمی‌دارد. همه معاملات از طریق قراردادهای هوشمند و مستقیم از کیف پول شما انجام می‌شود؛ همین موضوع امنیت، حریم خصوصی و کنترل بیشتری روی دارایی‌تان می‌دهد.',
    },
    {
      question: 'با چه کیف پولی می‌توانم وصل شوم؟',
      answer:
        'با هر کیف پول سازگار با Web3 می‌توانید وصل شوید. برای تجربه بهتر کیف پول‌های محبوب مثل MetaMask، Trust Wallet یا Ledger را پیشنهاد می‌کنیم. کافی است روی دکمه اتصال کیف پول بزنید.',
    },
    {
      question: 'آیا صراف برای سواپ کارمزد می‌گیرد؟',
      answer:
        'نه. رابط صراف از سواپ شما هیچ کارمزدی نمی‌گیرد — در کد سواپ هیچ گیرنده کارمزد یا درصدی وجود ندارد. معامله شما از طریق روتر PancakeSwap روی زنجیره BNB انجام می‌شود؛ پس هزینه‌هایی که می‌پردازید کارمزد داخلی تأمین‌کنندگان نقدینگی استخر (بخشی از قیمت استخر) و گس شبکه BNB است. همیشه قبل از تأیید، مبالغ نهایی را در کیف پول بررسی کنید.',
    },
    {
      question: '«کارمزد گس» چیست و چرا باید آن را بپردازم؟',
      answer:
        'کارمزد گس هزینه‌ای است که به اعتبارسنج‌های شبکه پرداخت می‌شود تا تراکنش شما را پردازش و تأیید کنند. این هزینه را DEX ما نمی‌گیرد؛ بخش بنیادین خود بلاک‌چین است (مثلاً زنجیره BNB). مقدار آن با شلوغی شبکه تغییر می‌کند.',
    },
    {
      question: 'سواپ از کدام قراردادها استفاده می‌کند؟',
      answer:
        'سواپ‌ها از طریق روتر PancakeSwap نسخه ۲ روی زنجیره BNB (0x10ED43C718714eb63d5aA57B78B54704E256024E) بین KRNT (0xA0dcd9f952842E2e2e5E5441CC50007d169AcE5B) و WBNB (0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c) انجام می‌شود. این آدرس‌ها را حرف‌به‌حرف بررسی کنید؛ تیم هرگز عبارت بازیابی شما را نمی‌خواهد.',
    },
    {
      question: 'معامله در DEX امن است؟',
      answer:
        'در DEX دارایی در کیف پول خودتان می‌ماند و ریسک حضانت صرافی حذف می‌شود — اما ریسک قرارداد هوشمند و بازار حذف نمی‌شود. برای خود صراف ممیزی شخص ثالث منتشرشده‌ای وجود ندارد؛ سواپ‌ها از قرارداد روتر PancakeSwap انجام می‌شود. آدرس قراردادها را از منابع رسمی بررسی کنید، اول با مبلغ کوچک آزمایش کنید و هرگز کلید خصوصی یا عبارت بازیابی را با کسی به اشتراک نگذارید.',
    },
    {
      question: 'چطور معامله را شروع کنم؟',
      answer:
        '۱. کیف پول Web3 خود را وصل کنید. ۲. مطمئن شوید ارز بومی بلاک‌چین (مثلاً BNB) برای کارمزد گس در کیف پول دارید. ۳. توکن‌های موردنظر برای سواپ را انتخاب کنید. ۴. تعامل توکن را تأیید کنید (اگر بار اول است). ۵. تراکنش سواپ را در کیف پول تأیید کنید.',
    },
  ],
  ru: [
    {
      question: 'Что такое децентрализованная биржа (DEX)?',
      answer:
        'Децентрализованная биржа — это одноранговая площадка, где трейдеры криптовалют совершают сделки напрямую друг с другом. DEX некастодиальны: пользователь сохраняет контроль над своими приватными ключами при сделках.',
    },
    {
      question: 'Чем эта DEX отличается от централизованной биржи (CEX)?',
      answer:
        'В отличие от централизованных бирж вроде Binance или Coinbase, наша DEX не хранит ваши средства и личные данные. Все сделки исполняются через смарт-контракты напрямую из вашего кошелька. Это даёт больше безопасности, приватности и контроля над активами.',
    },
    {
      question: 'Какой кошелёк можно подключить?',
      answer:
        'Подойдёт любой Web3-кошелёк. Для лучшего опыта рекомендуем популярные кошельки: MetaMask, Trust Wallet или Ledger. Просто нажмите кнопку подключения кошелька.',
    },
    {
      question: 'Взимает ли Sarraff комиссию за обмен?',
      answer:
        'Нет. Интерфейс Sarraff не берёт комиссию с вашего обмена — в коде обмена нет получателя комиссии или процента. Сделка исполняется через роутер PancakeSwap в BNB Chain, поэтому вы платите встроенную комиссию поставщиков ликвидности пула (часть цены пула) и газ сети BNB Chain. Всегда проверяйте итоговые суммы в кошельке перед подтверждением.',
    },
    {
      question: 'Что такое «газ» и почему его нужно платить?',
      answer:
        'Газ — это комиссии валидаторам сети за обработку и подтверждение вашей транзакции в блокчейне. Эти комиссии собирает не наша DEX; это фундаментальная часть самого блокчейна (например, BNB Chain). Размер зависит от загруженности сети.',
    },
    {
      question: 'Какие контракты использует обмен?',
      answer:
        'Обмены идут через роутер PancakeSwap V2 в BNB Chain (0x10ED43C718714eb63d5aA57B78B54704E256024E) между KRNT (0xA0dcd9f952842E2e2e5E5441CC50007d169AcE5B) и WBNB (0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c). Проверяйте эти адреса посимвольно перед любым подтверждением; команда никогда не попросит вашу сид-фразу.',
    },
    {
      question: 'Безопасна ли торговля на DEX?',
      answer:
        'DEX оставляет средства в вашем кошельке, убирая риск хранения на бирже, — но не убирает риски смарт-контрактов и рынка. У самого Sarraff нет опубликованного аудита третьей стороны; обмены исполняются через контракт роутера PancakeSwap. Проверяйте адреса контрактов в официальных источниках, сначала тестируйте малой суммой и никогда не делитесь приватным ключом или сид-фразой.',
    },
    {
      question: 'Как начать торговать?',
      answer:
        '1. Подключите Web3-кошелёк. 2. Убедитесь, что в кошельке есть нативная валюта блокчейна (например, BNB) для газа. 3. Выберите токены для обмена. 4. Подтвердите взаимодействие с токеном (если впервые). 5. Подтвердите транзакцию обмена в кошельке.',
    },
  ],
  ar: [
    {
      question: 'ما هي البورصة اللامركزية (DEX)؟',
      answer:
        'البورصة اللامركزية سوق من نظير إلى نظير يتداول فيه متداولو العملات الرقمية مباشرة مع بعضهم. بورصات DEX غير احتجازية، أي أن المستخدم يحتفظ بالسيطرة على مفاتيحه الخاصة أثناء التداول.',
    },
    {
      question: 'كيف تختلف هذه البورصة عن البورصة المركزية (CEX)؟',
      answer:
        'على عكس البورصات المركزية مثل Binance أو Coinbase، لا تحتفظ بورصتنا بأموالك أو بياناتك الشخصية. تُنفَّذ جميع الصفقات عبر العقود الذكية مباشرة من محفظتك، ما يمنحك أمانًا وخصوصية وتحكمًا أكبر في أصولك.',
    },
    {
      question: 'ما المحفظة التي يمكنني الاتصال بها؟',
      answer:
        'يمكنك الاتصال بأي محفظة متوافقة مع Web3. نوصي بالمحافظ الشائعة مثل MetaMask أو Trust Wallet أو Ledger لتجربة أفضل. اضغط زر اتصال المحفظة للبدء.',
    },
    {
      question: 'هل تتقاضى Sarraff رسوم مبادلة؟',
      answer:
        'لا. واجهة Sarraff لا تأخذ أي رسوم من مبادلتك — لا يوجد في كود المبادلة مستلم رسوم أو نسبة مئوية. تُنفَّذ صفقتك عبر موجّه PancakeSwap على سلسلة BNB، لذا ما تدفعه هو رسم مزودي سيولة المجمع المدمج في سعر المجمع وغاز شبكة BNB. تحقق دائمًا من المبالغ النهائية في محفظتك قبل التأكيد.',
    },
    {
      question: 'ما هي «رسوم الغاز» ولماذا أدفعها؟',
      answer:
        'رسوم الغاز هي رسوم تُدفع لمدققي الشبكة لمعالجة معاملتك والتحقق منها على البلوكتشين. لا تجمعها بورصتنا؛ إنها جزء أساسي من البلوكتشين نفسه (مثل سلسلة BNB). وتتغير قيمتها بحسب ازدحام الشبكة.',
    },
    {
      question: 'ما العقود التي تستخدمها المبادلة؟',
      answer:
        'تتم المبادلات عبر موجّه PancakeSwap V2 على سلسلة BNB (0x10ED43C718714eb63d5aA57B78B54704E256024E) بين KRNT (0xA0dcd9f952842E2e2e5E5441CC50007d169AcE5B) وWBNB (0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c). تحقق من هذه العناوين حرفًا بحرف قبل الموافقة على أي شيء؛ الفريق لن يطلب عبارة الاسترداد أبدًا.',
    },
    {
      question: 'هل التداول على DEX آمن؟',
      answer:
        'تُبقي DEX أموالك في محفظتك، ما يزيل مخاطر احتجاز البورصة — لكنه لا يزيل مخاطر العقود الذكية والسوق. لا يوجد تدقيق منشور من طرف ثالث لـSarraff نفسها؛ تُنفَّذ المبادلات عبر عقد موجّه PancakeSwap. تحقق من عناوين العقود من المصادر الرسمية، واختبر بمبلغ صغير أولًا، ولا تشارك مفتاحك الخاص أو عبارة الاسترداد مع أي شخص.',
    },
    {
      question: 'كيف أبدأ التداول؟',
      answer:
        '١. صِل محفظة Web3 الخاصة بك. ٢. تأكد من وجود عملة البلوكتشين الأصلية (مثل BNB) في محفظتك لرسوم الغاز. ٣. اختر الرموز التي تريد مبادلتها. ٤. وافق على تفاعل الرمز (إذا كانت المرة الأولى). ٥. أكّد معاملة المبادلة في محفظتك.',
    },
  ],
  es: [
    {
      question: '¿Qué es un exchange descentralizado (DEX)?',
      answer:
        'Un exchange descentralizado es un mercado entre pares donde los traders de criptomonedas operan directamente entre sí. Los DEX no tienen custodia: el usuario mantiene el control de sus claves privadas al operar.',
    },
    {
      question: '¿En qué se diferencia este DEX de un exchange centralizado (CEX)?',
      answer:
        'A diferencia de los exchanges centralizados como Binance o Coinbase, nuestro DEX no guarda tus fondos ni tus datos personales. Todas las operaciones se ejecutan mediante contratos inteligentes directamente desde tu billetera, con más seguridad, privacidad y control sobre tus activos.',
    },
    {
      question: '¿Qué billetera puedo conectar?',
      answer:
        'Puedes conectarte con cualquier billetera compatible con Web3. Recomendamos billeteras populares como MetaMask, Trust Wallet o Ledger para la mejor experiencia. Solo pulsa el botón de conectar billetera.',
    },
    {
      question: '¿Sarraff cobra una comisión por el intercambio?',
      answer:
        'No. La interfaz de Sarraff no toma ninguna comisión de tu intercambio: no hay receptor de comisiones ni porcentaje en el código. Tu operación se ejecuta a través del router de PancakeSwap en BNB Chain, así que pagas la comisión integrada de los proveedores de liquidez del pool (parte del precio del pool) y el gas de la red BNB. Revisa siempre los montos finales en tu billetera antes de confirmar.',
    },
    {
      question: '¿Qué son las «comisiones de gas» y por qué debo pagarlas?',
      answer:
        'Las comisiones de gas se pagan a los validadores de la red para procesar y validar tu transacción en la blockchain. No las cobra nuestro DEX; son parte fundamental de la propia blockchain (por ejemplo, BNB Chain). Su monto varía según la congestión de la red.',
    },
    {
      question: '¿Qué contratos usa el intercambio?',
      answer:
        'Los intercambios se ejecutan a través del router PancakeSwap V2 en BNB Chain (0x10ED43C718714eb63d5aA57B78B54704E256024E) entre KRNT (0xA0dcd9f952842E2e2e5E5441CC50007d169AcE5B) y WBNB (0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c). Verifica estas direcciones carácter por carácter antes de aprobar nada; el equipo nunca te pedirá tu frase semilla.',
    },
    {
      question: '¿Es seguro operar en un DEX?',
      answer:
        'Un DEX mantiene tus fondos en tu propia billetera, eliminando el riesgo de custodia del exchange, pero no elimina el riesgo de contratos inteligentes ni de mercado. Sarraff no tiene una auditoría de terceros publicada; los intercambios se ejecutan a través del contrato router de PancakeSwap. Verifica las direcciones en fuentes oficiales, prueba primero con un monto pequeño y nunca compartas tu clave privada ni tu frase semilla.',
    },
    {
      question: '¿Cómo empiezo a operar?',
      answer:
        '1. Conecta tu billetera Web3. 2. Asegúrate de tener la moneda nativa de la blockchain (por ejemplo, BNB) para el gas. 3. Elige los tokens que quieres intercambiar. 4. Aprueba la interacción del token (si es la primera vez). 5. Confirma la transacción en tu billetera.',
    },
  ],
};
