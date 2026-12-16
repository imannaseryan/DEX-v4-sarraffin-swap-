import type { Lang } from './content';

export const JETTON_MASTER = 'EQCxjVmStoNp6wNIjMFkUDcR29ujLkRvRrTKmsI-f5G8r_M-';
export const POOL_URL = 'https://tonviewer.com/EQDjr9Mw58WBe8-aiSvNzvpgLWvUt92xW2gF_512YQZS-6JI';
export const JETTON_URL = `https://tonviewer.com/${JETTON_MASTER}`;
export const DEXSCREENER_URL =
  'https://dexscreener.com/ton/eqdjr9mw58wbe8-aisvnzvpglwvut92xw2gf_512yqzs-6ji';

export interface TonContent {
  title: string;
  description: string;
  intro: string[];
  verifyTitle: string;
  verifySteps: { name: string; text: string }[];
  poolTitle: string;
  poolBody: string[];
  poolFacts: { label: string; value: string }[];
  riskTitle: string;
  riskBody: string[];
  telegramTitle: string;
  telegramBody: string[];
  linksTitle: string;
  readArticle: string;
}

export const TON_CONTENT: Record<Lang, TonContent> = {
  en: {
    title: 'KRNT on TON — jetton, pool and how to verify',
    description:
      'KRNT also exists on TON as a jetton for Telegram surfaces. The jetton master address, how to verify it on Tonviewer, and an honest read of the STON.fi KRNT/GRAM pool: about $1 of liquidity, zero trades — presence, not a deep market.',
    intro: [
      'TON is the blockchain behind Telegram’s crypto surfaces, so KARNET keeps a Telegram-native presence there: KRNT exists on TON as a **jetton** (TON’s token standard, TEP-74), minted in November 2026. The canonical KRNT remains the BEP-20 contract on BNB Chain; the jetton is the form KRNT takes inside Telegram, where the bot, the Mini App and the BlockBazar Telegram shop operate.',
      'A jetton is not one contract. The **jetton master** holds the token’s identity — supply, metadata and minting rules — and every holder has a small **jetton wallet** contract. Names and logos can be copied in minutes; the master address cannot. That is why verification always starts from the master.',
    ],
    verifyTitle: 'Verify the KRNT jetton before you touch it',
    verifySteps: [
      {
        name: 'Take the master address from an official source',
        text: 'The KRNT jetton master is EQCxjVmStoNp6wNIjMFkUDcR29ujLkRvRrTKmsI-f5G8r_M-. Copy it from this page or krnt.in — never from a comment, ad or direct message.',
      },
      {
        name: 'Match the metadata on Tonviewer',
        text: 'Open the master on Tonviewer and confirm the name, symbol and decimals match the official listing, and that the address matches character for character.',
      },
      {
        name: 'Check pool depth before any swap',
        text: 'Open the pool page and read how much of each side is pooled and what the 24-hour volume is. If your trade is a large fraction of the pool, price impact will consume it — walk away or test with dust only.',
      },
      {
        name: 'Treat zero-trade prices as placeholders',
        text: 'A pool with zero trades has no market price, only a formula output. Quoting a “price” from it is arithmetically possible and economically meaningless.',
      },
      {
        name: 'Test small and verify the trace',
        text: 'Swap a trivial amount first and confirm on Tonviewer that the output jetton arrived in your jetton wallet before trading anything meaningful.',
      },
    ],
    poolTitle: 'The STON.fi pool, honestly',
    poolBody: [
      'A KRNT/GRAM pool is live on STON.fi, TON’s main DEX. As verified on 2026-12-16 it holds about **39.99 KRNT and 1.00 GRAM — roughly $1 of total liquidity — with zero trades**. That makes it a presence and price-reference placeholder, not a market: any swap of meaningful size would suffer extreme price impact, because the pool simply does not hold enough of the other side to pay near the quoted price.',
      'We state this plainly because thin-pool numbers are easy to misread as a market price. If you open the pool, treat its quoted rate as a formula output. The Sarraff swap on this site trades KRNT/WBNB on BNB Chain, where the canonical token lives.',
    ],
    poolFacts: [
      { label: 'Jetton master', value: JETTON_MASTER },
      { label: 'Pool (STON.fi KRNT/GRAM)', value: '39.99 KRNT + 1.00 GRAM (≈ $1)' },
      { label: 'Trades', value: '0 (verified 2026-12-16)' },
      { label: 'Canonical KRNT', value: 'BEP-20 on BNB Chain' },
    ],
    riskTitle: 'DEX risk is real',
    riskBody: [
      'In December 2026 STON.fi disclosed an exploit that drained seven small pools of roughly 20,000 GRAM; the pools reopened on December 15–16 with treasury-funded replacements, and the KRNT pool was not among those drained. The lesson stands: pool contracts are only as safe as their code and keys, small pools are softer targets, and replacement was a treasury decision, not a guarantee. Size any DEX position so a pool failure is survivable.',
    ],
    telegramTitle: 'Participating through Telegram',
    telegramBody: [
      'Inside Telegram, KRNT activity runs on TON: the KARNET channel and community, the KRNT bot and Mini App (games, quests and XP), and the BlockBazar Telegram shop, where KRNT jetton payments receive a 10% discount. Start from the official channel and verify every address you meet against this page or krnt.in.',
    ],
    linksTitle: 'Official links',
    readArticle: 'Read the full guide: How TON swaps work — jettons, pools and price impact',
  },
  fa: {
    title: 'KRNT روی تون — جتون، استخر و روش بررسی',
    description:
      'KRNT روی شبکه تون هم به‌صورت جتون برای سطوح تلگرام وجود دارد. آدرس مستر جتون، روش بررسی آن در Tonviewer و خوانش صادقانه استخر KRNT/GRAM در STON.fi: حدود ۱ دلار نقدینگی و صفر معامله — حضور است، نه بازار عمیق.',
    intro: [
      'تون بلاک‌چین پشت سطوح کریپتوی تلگرام است و کارنت حضور بومی تلگرامی خود را آنجا نگه می‌دارد: KRNT روی تون به‌صورت **جتون** (استاندارد توکن تون، TEP-74) وجود دارد و در نوامبر ۲۰۲۶ مینت شده است. KRNT اصلی همچنان قرارداد BEP-20 روی زنجیره BNB است؛ جتون شکلی است که KRNT داخل تلگرام می‌گیرد، جایی که ربات، مینی‌اپ و فروشگاه تلگرامی بلاک‌بازار کار می‌کنند.',
      'جتون یک قرارداد واحد نیست. **مستر جتون** هویت توکن را نگه می‌دارد — عرضه، متادیتا و قوانین مینت — و هر دارنده یک قرارداد کوچک **کیف پول جتون** دارد. نام و لوگو در چند دقیقه کپی می‌شود؛ آدرس مستر نه. برای همین بررسی همیشه از مستر شروع می‌شود.',
    ],
    verifyTitle: 'قبل از هر کاری جتون KRNT را بررسی کنید',
    verifySteps: [
      {
        name: 'آدرس مستر را از منبع رسمی بگیرید',
        text: 'مستر جتون KRNT این است: EQCxjVmStoNp6wNIjMFkUDcR29ujLkRvRrTKmsI-f5G8r_M-. آن را از همین صفحه یا krnt.in کپی کنید — هرگز از کامنت، تبلیغ یا پیام مستقیم.',
      },
      {
        name: 'متادیتا را در Tonviewer تطبیق دهید',
        text: 'مستر را در Tonviewer باز کنید و مطمئن شوید نام، نماد و اعشار با فهرست رسمی یکی است و آدرس حرف‌به‌حرف مطابقت دارد.',
      },
      {
        name: 'قبل از هر سواپ عمق استخر را ببینید',
        text: 'صفحه استخر را باز کنید و بخوانید از هر طرف چقدر در استخر است و حجم ۲۴ ساعته چقدر است. اگر معامله شما بخش بزرگی از استخر باشد، اثر قیمتی آن را می‌خورد — یا منصرف شوید یا فقط با مبلغ ناچیز آزمایش کنید.',
      },
      {
        name: 'قیمت استخر بدون معامله را جای‌نگهدار بدانید',
        text: 'استخری با صفر معامله قیمت بازار ندارد؛ فقط خروجی یک فرمول دارد. نقل «قیمت» از آن از نظر حسابی ممکن و از نظر اقتصادی بی‌معناست.',
      },
      {
        name: 'کوچک آزمایش کنید و رد تراکنش را بررسی کنید',
        text: 'اول مبلغ ناچیزی سواپ کنید و در Tonviewer مطمئن شوید جتون خروجی به کیف پول جتون شما رسیده است، بعد سراغ مبالغ معنادار بروید.',
      },
    ],
    poolTitle: 'استخر STON.fi، صادقانه',
    poolBody: [
      'یک استخر KRNT/GRAM روی STON.fi، صرافی غیرمتمرکز اصلی تون، فعال است. طبق بررسی ۲۰۲۶-۱۲-۱۶ حدود **۳۹٫۹۹ KRNT و ۱٫۰۰ GRAM — تقریباً ۱ دلار نقدینگی کل — با صفر معامله** دارد. پس این استخر حضور و مرجع قیمت است، نه بازار: هر سواپ معناداری اثر قیمتی شدید می‌خورد، چون استخر به اندازه کافی از طرف مقابل ندارد تا نزدیک قیمت اعلامی بپردازد.',
      'این را شفاف می‌گوییم چون اعداد استخرهای کم‌عمق به‌راحتی با قیمت بازار اشتباه گرفته می‌شوند. اگر استخر را باز کردید، نرخ اعلامی‌اش را خروجی فرمول بدانید. سواپ صراف در همین سایت KRNT/WBNB را روی زنجیره BNB معامله می‌کند، جایی که توکن اصلی زندگی می‌کند.',
    ],
    poolFacts: [
      { label: 'مستر جتون', value: JETTON_MASTER },
      { label: 'استخر (STON.fi KRNT/GRAM)', value: '۳۹٫۹۹ KRNT + ۱٫۰۰ GRAM (تقریباً ۱ دلار)' },
      { label: 'معاملات', value: '۰ (بررسی‌شده در ۲۰۲۶-۱۲-۱۶)' },
      { label: 'KRNT اصلی', value: 'BEP-20 روی زنجیره BNB' },
    ],
    riskTitle: 'ریسک صرافی غیرمتمرکز واقعی است',
    riskBody: [
      'در دسامبر ۲۰۲۶ STON.fi یک رخنه امنیتی را افشا کرد که هفت استخر کوچک را حدود ۲۰٬۰۰۰ GRAM تخلیه کرد؛ استخرها در ۱۵ تا ۱۶ دسامبر با جایگزینی از خزانه بازگشایی شدند و استخر KRNT جزو تخلیه‌شده‌ها نبود. درسش روشن است: قراردادهای استخر به اندازه کد و کلیدهایشان امن‌اند، استخرهای کوچک هدف نرم‌تری‌اند و جایگزینی تصمیم خزانه بود، نه تضمین. اندازه هر موقعیت در DEX را طوری بگیرید که شکست استخر قابل تحمل باشد.',
    ],
    telegramTitle: 'مشارکت از طریق تلگرام',
    telegramBody: [
      'داخل تلگرام، فعالیت KRNT روی تون می‌چرخد: کانال و جامعه کارنت، ربات و مینی‌اپ KRNT (بازی‌ها، مأموریت‌ها و XP) و فروشگاه تلگرامی بلاک‌بازار که در آن پرداخت با جتون KRNT ده درصد تخفیف دارد. از کانال رسمی شروع کنید و هر آدرسی را که دیدید با همین صفحه یا krnt.in تطبیق دهید.',
    ],
    linksTitle: 'لینک‌های رسمی',
    readArticle: 'راهنمای کامل را بخوانید: سواپ‌های تون چطور کار می‌کنند — جتون‌ها، استخرها و اثر قیمتی',
  },
  ru: {
    title: 'KRNT в TON — джеттон, пул и как проверять',
    description:
      'KRNT существует и в TON как джеттон для поверхностей Telegram. Адрес мастера джеттона, проверка в Tonviewer и честный разбор пула KRNT/GRAM на STON.fi: около $1 ликвидности, ноль сделок — присутствие, а не глубокий рынок.',
    intro: [
      'TON — блокчейн крипто-поверхностей Telegram, поэтому KARNET держит там нативное присутствие: KRNT существует в TON как **джеттон** (стандарт токенов TON, TEP-74), выпущенный в ноябре 2026 года. Канонический KRNT остаётся контрактом BEP-20 в BNB Chain; джеттон — форма KRNT внутри Telegram, где работают бот, Mini App и Telegram-магазин BlockBazar.',
      'Джеттон — не один контракт. **Мастер джеттона** хранит идентичность токена — предложение, метаданные и правила выпуска, — а у каждого держателя есть небольшой контракт **кошелька джеттона**. Имена и логотипы копируются за минуты; адрес мастера — нет. Поэтому проверка всегда начинается с мастера.',
    ],
    verifyTitle: 'Проверьте джеттон KRNT, прежде чем трогать его',
    verifySteps: [
      {
        name: 'Берите адрес мастера из официального источника',
        text: 'Мастер джеттона KRNT: EQCxjVmStoNp6wNIjMFkUDcR29ujLkRvRrTKmsI-f5G8r_M-. Копируйте его с этой страницы или krnt.in — никогда из комментария, рекламы или личных сообщений.',
      },
      {
        name: 'Сверьте метаданные в Tonviewer',
        text: 'Откройте мастер в Tonviewer и убедитесь, что имя, символ и десятичные знаки совпадают с официальным листингом, а адрес совпадает посимвольно.',
      },
      {
        name: 'Проверьте глубину пула перед обменом',
        text: 'Откройте страницу пула: сколько каждой стороны в пуле и каков объём за 24 часа? Если ваша сделка — большая доля пула, ценовое воздействие её съест — откажитесь или тестируйте пылью.',
      },
      {
        name: 'Считайте цены пулов без сделок заглушками',
        text: 'У пула с нулём сделок нет рыночной цены — только вывод формулы. Цитировать «цену» из него арифметически можно, экономически — бессмысленно.',
      },
      {
        name: 'Тестируйте малым и проверяйте след',
        text: 'Сначала обменяйте ничтожную сумму и убедитесь в Tonviewer, что выходной джеттон пришёл в ваш кошелёк джеттона, прежде чем торговать чем-то значимым.',
      },
    ],
    poolTitle: 'Пул STON.fi — честно',
    poolBody: [
      'Пул KRNT/GRAM работает на STON.fi, главной DEX сети TON. По проверке 2026-12-16 в нём около **39.99 KRNT и 1.00 GRAM — примерно $1 общей ликвидности — и ноль сделок**. Это присутствие и ценовой ориентир, а не рынок: любой значимый обмен получит экстремальное ценовое воздействие, потому что в пуле просто нет достаточно второй стороны, чтобы платить близко к котируемой цене.',
      'Мы говорим это прямо, потому что цифры мелких пулов легко принять за рыночную цену. Открыв пул, считайте его курс выводом формулы. Обмен Sarraff на этом сайте торгует KRNT/WBNB в BNB Chain, где живёт канонический токен.',
    ],
    poolFacts: [
      { label: 'Мастер джеттона', value: JETTON_MASTER },
      { label: 'Пул (STON.fi KRNT/GRAM)', value: '39.99 KRNT + 1.00 GRAM (≈ $1)' },
      { label: 'Сделки', value: '0 (проверено 2026-12-16)' },
      { label: 'Канонический KRNT', value: 'BEP-20 в BNB Chain' },
    ],
    riskTitle: 'Риск DEX реален',
    riskBody: [
      'В декабре 2026 года STON.fi раскрыла эксплойт, опустошивший семь малых пулов примерно на 20 000 GRAM; пулы переоткрылись 15–16 декабря с заменами из казны, и пул KRNT не был опустошён. Урок: контракты пулов безопасны лишь настолько, насколько безопасны их код и ключи; малые пулы — более мягкие цели, а замена была решением казны, а не гарантией. Размер позиции на DEX должен переживать отказ пула.',
    ],
    telegramTitle: 'Участие через Telegram',
    telegramBody: [
      'Внутри Telegram активность KRNT идёт на TON: канал и сообщество KARNET, бот и Mini App KRNT (игры, задания и XP) и Telegram-магазин BlockBazar, где оплата джеттоном KRNT даёт скидку 10%. Начинайте с официального канала и сверяйте каждый встречный адрес с этой страницей или krnt.in.',
    ],
    linksTitle: 'Официальные ссылки',
    readArticle: 'Полное руководство: как работают обмены в TON — джеттоны, пулы и ценовое воздействие',
  },
  ar: {
    title: 'KRNT على TON — الجيتون والمجمع وكيفية التحقق',
    description:
      'يوجد KRNT أيضًا على TON كجيتون لأسطح تيليجرام. عنوان ماستر الجيتون، وكيفية التحقق منه في Tonviewer، وقراءة صادقة لمجمع KRNT/GRAM على STON.fi: نحو دولار واحد من السيولة وصفر صفقات — حضور، لا سوق عميق.',
    intro: [
      'TON هي البلوكتشين خلف أسطح العملات الرقمية في تيليجرام، لذا تحتفظ KARNET بحضور أصيل هناك: يوجد KRNT على TON كـ**جيتون** (معيار رموز TON، TEP-74) صُكّ في نوفمبر 2026. يبقى KRNT الأساسي عقد BEP-20 على سلسلة BNB؛ والجيتون هو شكل KRNT داخل تيليجرام حيث يعمل البوت والتطبيق المصغر ومتجر BlockBazar على تيليجرام.',
      'الجيتون ليس عقدًا واحدًا. **ماستر الجيتون** يحمل هوية الرمز — العرض والبيانات الوصفية وقواعد الصك — ولكل حامل عقد صغير هو **محفظة الجيتون**. الأسماء والشعارات تُنسخ في دقائق؛ عنوان الماستر لا. لهذا يبدأ التحقق دائمًا من الماستر.',
    ],
    verifyTitle: 'تحقق من جيتون KRNT قبل أن تلمسه',
    verifySteps: [
      {
        name: 'خذ عنوان الماستر من مصدر رسمي',
        text: 'ماستر جيتون KRNT هو EQCxjVmStoNp6wNIjMFkUDcR29ujLkRvRrTKmsI-f5G8r_M-. انسخه من هذه الصفحة أو krnt.in — لا من تعليق أو إعلان أو رسالة خاصة أبدًا.',
      },
      {
        name: 'طابِق البيانات الوصفية في Tonviewer',
        text: 'افتح الماستر في Tonviewer وتأكد أن الاسم والرمز والكسور العشرية تطابق الإدراج الرسمي، وأن العنوان يطابق حرفًا بحرف.',
      },
      {
        name: 'افحص عمق المجمع قبل أي مبادلة',
        text: 'افتح صفحة المجمع واقرأ كم من كل جانب مجمّع وما حجم 24 ساعة. إذا كانت صفقتك جزءًا كبيرًا من المجمع فسيستهلكها تأثير السعر — انسحب أو اختبر بمبلغ تافه فقط.',
      },
      {
        name: 'اعتبر أسعار المجمعات بلا صفقات عناصر نائبة',
        text: 'المجمع بصفر صفقات ليس له سعر سوق، بل مخرجات صيغة فقط. اقتباس «سعر» منه ممكن حسابيًا وعديم المعنى اقتصاديًا.',
      },
      {
        name: 'اختبر بمبلغ صغير وتحقق من الأثر',
        text: 'بادِل مبلغًا تافهًا أولًا وتأكد في Tonviewer أن جيتون الخرج وصل إلى محفظة الجيتون لديك قبل تداول أي شيء ذي معنى.',
      },
    ],
    poolTitle: 'مجمع STON.fi بصدق',
    poolBody: [
      'مجمع KRNT/GRAM يعمل على STON.fi، بورصة TON اللامركزية الرئيسية. بحسب التحقق في 2026-12-16 يحتوي على نحو **39.99 KRNT و1.00 GRAM — قرابة دولار واحد من السيولة الإجمالية — وبصفر صفقات**. هذا حضور ومرجع سعري، لا سوق: أي مبادلة ذات حجم ستعاني تأثير سعر شديدًا، لأن المجمع لا يملك ما يكفي من الجانب الآخر للدفع قرب السعر المعلن.',
      'نقول هذا بوضوح لأن أرقام المجمعات الضحلة يسهل قراءتها كسعر سوق. إذا فتحت المجمع فاعتبر سعره مخرجات صيغة. مبادلة Sarraff في هذا الموقع تتداول KRNT/WBNB على سلسلة BNB حيث يعيش الرمز الأساسي.',
    ],
    poolFacts: [
      { label: 'ماستر الجيتون', value: JETTON_MASTER },
      { label: 'المجمع (STON.fi KRNT/GRAM)', value: '39.99 KRNT + 1.00 GRAM (≈ $1)' },
      { label: 'الصفقات', value: '0 (تم التحقق 2026-12-16)' },
      { label: 'KRNT الأساسي', value: 'BEP-20 على سلسلة BNB' },
    ],
    riskTitle: 'مخاطر البورصات اللامركزية حقيقية',
    riskBody: [
      'في ديسمبر 2026 كشفت STON.fi عن ثغرة استنزفت سبعة مجمعات صغيرة بنحو 20,000 GRAM؛ أُعيد فتح المجمعات في 15–16 ديسمبر ببدائل ممولة من الخزانة، ولم يكن مجمع KRNT من المستنزفة. الدرس: عقود المجمعات آمنة بقدر كودها ومفاتيحها، والمجمعات الصغيرة أهداف أسهل، والاستبدال كان قرار خزانة لا ضمانًا. حدّد حجم أي مركز بحيث يكون فشل المجمع قابلًا للتحمل.',
    ],
    telegramTitle: 'المشاركة عبر تيليجرام',
    telegramBody: [
      'داخل تيليجرام يعمل نشاط KRNT على TON: قناة KARNET ومجتمعها، وبوت KRNT والتطبيق المصغر (ألعاب ومهام ونقاط XP)، ومتجر BlockBazar على تيليجرام حيث تمنح مدفوعات جيتون KRNT خصم 10%. ابدأ من القناة الرسمية وطابِق كل عنوان تقابله مع هذه الصفحة أو krnt.in.',
    ],
    linksTitle: 'الروابط الرسمية',
    readArticle: 'اقرأ الدليل الكامل: كيف تعمل مبادلات TON — الجيتونات والمجمعات وتأثير السعر',
  },
  es: {
    title: 'KRNT en TON — jetton, pool y cómo verificar',
    description:
      'KRNT también existe en TON como jetton para las superficies de Telegram. La dirección del jetton master, cómo verificarla en Tonviewer y una lectura honesta del pool KRNT/GRAM de STON.fi: cerca de $1 de liquidez, cero operaciones — presencia, no un mercado profundo.',
    intro: [
      'TON es la blockchain detrás de las superficies cripto de Telegram, así que KARNET mantiene allí una presencia nativa: KRNT existe en TON como **jetton** (el estándar de tokens de TON, TEP-74), acuñado en noviembre de 2026. El KRNT canónico sigue siendo el contrato BEP-20 en BNB Chain; el jetton es la forma que KRNT toma dentro de Telegram, donde operan el bot, la Mini App y la tienda de BlockBazar en Telegram.',
      'Un jetton no es un solo contrato. El **jetton master** guarda la identidad del token — suministro, metadatos y reglas de acuñación — y cada titular tiene un pequeño contrato de **jetton wallet**. Los nombres y logos se copian en minutos; la dirección del master no. Por eso la verificación siempre empieza por el master.',
    ],
    verifyTitle: 'Verifica el jetton KRNT antes de tocarlo',
    verifySteps: [
      {
        name: 'Toma la dirección del master de una fuente oficial',
        text: 'El jetton master de KRNT es EQCxjVmStoNp6wNIjMFkUDcR29ujLkRvRrTKmsI-f5G8r_M-. Cópiala de esta página o de krnt.in, nunca de un comentario, un anuncio o un mensaje directo.',
      },
      {
        name: 'Compara los metadatos en Tonviewer',
        text: 'Abre el master en Tonviewer y confirma que nombre, símbolo y decimales coinciden con el listado oficial, y que la dirección coincide carácter por carácter.',
      },
      {
        name: 'Revisa la profundidad del pool antes de intercambiar',
        text: 'Abre la página del pool: ¿cuánto hay de cada lado y cuál es el volumen de 24 horas? Si tu operación es una fracción grande del pool, el impacto de precio se la comerá: retírate o prueba solo con montos mínimos.',
      },
      {
        name: 'Trata los precios sin operaciones como marcadores',
        text: 'Un pool con cero operaciones no tiene precio de mercado, solo la salida de una fórmula. Citar un «precio» de ahí es aritméticamente posible y económicamente vacío.',
      },
      {
        name: 'Prueba con poco y verifica el rastro',
        text: 'Intercambia primero un monto trivial y confirma en Tonviewer que el jetton de salida llegó a tu jetton wallet antes de operar cualquier cosa significativa.',
      },
    ],
    poolTitle: 'El pool de STON.fi, con honestidad',
    poolBody: [
      'Un pool KRNT/GRAM está activo en STON.fi, el DEX principal de TON. Según la verificación del 2026-12-16 contiene unos **39.99 KRNT y 1.00 GRAM — alrededor de $1 de liquidez total — con cero operaciones**. Es presencia y referencia de precio, no un mercado: cualquier intercambio de tamaño sufriría un impacto de precio extremo, porque el pool no guarda suficiente del otro lado para pagar cerca del precio cotizado.',
      'Lo decimos claramente porque los números de pools poco profundos se leen fácil como precio de mercado. Si abres el pool, trata su tasa como salida de una fórmula. El intercambio de Sarraff en este sitio opera KRNT/WBNB en BNB Chain, donde vive el token canónico.',
    ],
    poolFacts: [
      { label: 'Jetton master', value: JETTON_MASTER },
      { label: 'Pool (STON.fi KRNT/GRAM)', value: '39.99 KRNT + 1.00 GRAM (≈ $1)' },
      { label: 'Operaciones', value: '0 (verificado el 2026-12-16)' },
      { label: 'KRNT canónico', value: 'BEP-20 en BNB Chain' },
    ],
    riskTitle: 'El riesgo DEX es real',
    riskBody: [
      'En diciembre de 2026 STON.fi reveló un exploit que drenó siete pools pequeños por unos 20 000 GRAM; reabrieron el 15–16 de diciembre con reemplazos financiados por la tesorería, y el pool de KRNT no fue drenado. La lección: los contratos de pool son tan seguros como su código y sus claves, los pools pequeños son blancos más blandos y el reemplazo fue una decisión de tesorería, no una garantía. Dimensiona cualquier posición para sobrevivir a un fallo del pool.',
    ],
    telegramTitle: 'Participar a través de Telegram',
    telegramBody: [
      'Dentro de Telegram, la actividad de KRNT corre sobre TON: el canal y la comunidad de KARNET, el bot y la Mini App de KRNT (juegos, misiones y XP) y la tienda de BlockBazar en Telegram, donde pagar con el jetton KRNT da un 10% de descuento. Empieza desde el canal oficial y verifica cada dirección contra esta página o krnt.in.',
    ],
    linksTitle: 'Enlaces oficiales',
    readArticle: 'Lee la guía completa: cómo funcionan los intercambios en TON — jettons, pools e impacto de precio',
  },
};
