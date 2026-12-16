import type { Lang } from './content';

export interface UiStrings {
  swap: string;
  learn: string;
  ton: string;
  glossary: string;
  faq: string;
  home: string;
  swapCta: string;
  learnTitle: string;
  learnIntro: string;
  readGuide: string;
  relatedGuides: string;
  keyTerms: string;
  disclaimer: string;
  faqTitle: string;
  faqIntro: string;
  learnMore: string;
  footerExplore: string;
  footerEcosystem: string;
  footerBlurb: string;
  pillars: Record<string, string>;
}

export const UI: Record<Lang, UiStrings> = {
  en: {
    swap: 'Swap',
    learn: 'Learn',
    ton: 'TON',
    glossary: 'Glossary',
    faq: 'FAQ',
    home: 'Home',
    swapCta: 'Swap KRNT',
    learnTitle: 'Sarraff Learn',
    learnIntro:
      'Plain-language guides on crypto safety, markets and how decentralized exchanges actually work. Every guide teaches one thing well — no signals, no price predictions, no profit promises.',
    readGuide: 'Read the guide',
    relatedGuides: 'Related guides',
    keyTerms: 'Key terms',
    disclaimer:
      'Education, not financial advice. Nothing on this page recommends buying or selling any asset. Verify contract addresses from official sources and test with small amounts first.',
    faqTitle: 'Frequently Asked Questions',
    faqIntro: 'How the Sarraff swap works, what it costs, and how to stay safe while using a decentralized exchange.',
    learnMore: 'Learn more',
    footerExplore: 'Explore',
    footerEcosystem: 'KARNET ecosystem',
    footerBlurb:
      'Sarraff is a FinTech media and crypto-education brand in the KARNET ecosystem, with a non-custodial KRNT/WBNB swap interface on BNB Chain.',
    pillars: {
      'Crypto Education': 'Crypto Education',
      'Market Intelligence': 'Market Intelligence',
      'Investment Literacy': 'Investment Literacy',
      'FinTech & Innovation': 'FinTech & Innovation',
      'Sarraff & KRNT': 'Sarraff & KRNT',
    },
  },
  fa: {
    swap: 'سواپ',
    learn: 'آموزش',
    ton: 'تون (TON)',
    glossary: 'واژه‌نامه',
    faq: 'پرسش‌های متداول',
    home: 'خانه',
    swapCta: 'سواپ KRNT',
    learnTitle: 'آموزش صراف',
    learnIntro:
      'راهنماهای ساده و دقیق درباره امنیت کریپتو، بازارها و سازوکار واقعی صرافی‌های غیرمتمرکز. هر راهنما یک موضوع را خوب یاد می‌دهد — بدون سیگنال، بدون پیش‌بینی قیمت، بدون وعده سود.',
    readGuide: 'خواندن راهنما',
    relatedGuides: 'راهنماهای مرتبط',
    keyTerms: 'واژه‌های کلیدی',
    disclaimer:
      'آموزش است، نه توصیه مالی. هیچ بخشی از این صفحه خرید یا فروش هیچ دارایی‌ای را توصیه نمی‌کند. آدرس قراردادها را از منابع رسمی بررسی کنید و اول با مبالغ کوچک آزمایش کنید.',
    faqTitle: 'پرسش‌های متداول',
    faqIntro: 'سواپ صراف چطور کار می‌کند، هزینه‌اش چیست و چطور هنگام استفاده از صرافی غیرمتمرکز امن بمانید.',
    learnMore: 'بیشتر بخوانید',
    footerExplore: 'بخش‌ها',
    footerEcosystem: 'اکوسیستم کارنت',
    footerBlurb:
      'صراف یک برند رسانه‌ای فین‌تک و آموزش کریپتو در اکوسیستم کارنت است و یک رابط سواپ غیرحضانتی KRNT/WBNB روی زنجیره BNB دارد.',
    pillars: {
      'Crypto Education': 'آموزش کریپتو',
      'Market Intelligence': 'هوش بازار',
      'Investment Literacy': 'سواد سرمایه‌گذاری',
      'FinTech & Innovation': 'فین‌تک و نوآوری',
      'Sarraff & KRNT': 'صراف و KRNT',
    },
  },
  ru: {
    swap: 'Обмен',
    learn: 'Обучение',
    ton: 'TON',
    glossary: 'Глоссарий',
    faq: 'Вопросы',
    home: 'Главная',
    swapCta: 'Обменять KRNT',
    learnTitle: 'Sarraff Learn',
    learnIntro:
      'Понятные руководства о безопасности в крипто, рынках и о том, как на самом деле работают децентрализованные биржи. Каждое руководство хорошо объясняет одну тему — без сигналов, прогнозов цен и обещаний прибыли.',
    readGuide: 'Читать руководство',
    relatedGuides: 'Связанные руководства',
    keyTerms: 'Ключевые термины',
    disclaimer:
      'Образование, а не финансовый совет. Ничто на этой странице не рекомендует покупать или продавать какие-либо активы. Проверяйте адреса контрактов в официальных источниках и сначала тестируйте малыми суммами.',
    faqTitle: 'Часто задаваемые вопросы',
    faqIntro: 'Как работает обмен Sarraff, сколько он стоит и как оставаться в безопасности на децентрализованной бирже.',
    learnMore: 'Подробнее',
    footerExplore: 'Разделы',
    footerEcosystem: 'Экосистема KARNET',
    footerBlurb:
      'Sarraff — финтех-медиа и бренд крипто-образования в экосистеме KARNET с некастодиальным интерфейсом обмена KRNT/WBNB в BNB Chain.',
    pillars: {
      'Crypto Education': 'Крипто-образование',
      'Market Intelligence': 'Рыночная аналитика',
      'Investment Literacy': 'Инвестиционная грамотность',
      'FinTech & Innovation': 'Финтех и инновации',
      'Sarraff & KRNT': 'Sarraff и KRNT',
    },
  },
  ar: {
    swap: 'المبادلة',
    learn: 'التعلّم',
    ton: 'TON',
    glossary: 'المسرد',
    faq: 'الأسئلة الشائعة',
    home: 'الرئيسية',
    swapCta: 'مبادلة KRNT',
    learnTitle: 'تعلّم مع Sarraff',
    learnIntro:
      'أدلة بلغة بسيطة حول أمان العملات الرقمية والأسواق وكيف تعمل البورصات اللامركزية فعليًا. كل دليل يعلّم موضوعًا واحدًا جيدًا — بلا إشارات، بلا توقعات أسعار، بلا وعود أرباح.',
    readGuide: 'اقرأ الدليل',
    relatedGuides: 'أدلة ذات صلة',
    keyTerms: 'مصطلحات أساسية',
    disclaimer:
      'تعليم، وليس نصيحة مالية. لا شيء في هذه الصفحة يوصي بشراء أو بيع أي أصل. تحقق من عناوين العقود من المصادر الرسمية واختبر بمبالغ صغيرة أولًا.',
    faqTitle: 'الأسئلة الشائعة',
    faqIntro: 'كيف تعمل مبادلة Sarraff، وكم تكلف، وكيف تبقى آمنًا أثناء استخدام بورصة لامركزية.',
    learnMore: 'اعرف المزيد',
    footerExplore: 'الأقسام',
    footerEcosystem: 'منظومة KARNET',
    footerBlurb:
      'Sarraff علامة إعلامية في التقنية المالية وتعليم العملات الرقمية ضمن منظومة KARNET، مع واجهة مبادلة غير احتجازية KRNT/WBNB على سلسلة BNB.',
    pillars: {
      'Crypto Education': 'تعليم العملات الرقمية',
      'Market Intelligence': 'ذكاء السوق',
      'Investment Literacy': 'الثقافة الاستثمارية',
      'FinTech & Innovation': 'التقنية المالية والابتكار',
      'Sarraff & KRNT': 'Sarraff وKRNT',
    },
  },
  es: {
    swap: 'Intercambio',
    learn: 'Aprende',
    ton: 'TON',
    glossary: 'Glosario',
    faq: 'Preguntas frecuentes',
    home: 'Inicio',
    swapCta: 'Intercambiar KRNT',
    learnTitle: 'Sarraff Learn',
    learnIntro:
      'Guías en lenguaje claro sobre seguridad cripto, mercados y cómo funcionan realmente los exchanges descentralizados. Cada guía enseña bien una cosa: sin señales, sin predicciones de precios, sin promesas de ganancias.',
    readGuide: 'Leer la guía',
    relatedGuides: 'Guías relacionadas',
    keyTerms: 'Términos clave',
    disclaimer:
      'Educación, no asesoramiento financiero. Nada en esta página recomienda comprar o vender ningún activo. Verifica las direcciones de contratos en fuentes oficiales y prueba primero con montos pequeños.',
    faqTitle: 'Preguntas frecuentes',
    faqIntro: 'Cómo funciona el intercambio de Sarraff, cuánto cuesta y cómo mantenerte seguro usando un exchange descentralizado.',
    learnMore: 'Más información',
    footerExplore: 'Explora',
    footerEcosystem: 'Ecosistema KARNET',
    footerBlurb:
      'Sarraff es una marca de medios fintech y educación cripto en el ecosistema KARNET, con una interfaz de intercambio KRNT/WBNB sin custodia en BNB Chain.',
    pillars: {
      'Crypto Education': 'Educación cripto',
      'Market Intelligence': 'Inteligencia de mercado',
      'Investment Literacy': 'Educación financiera',
      'FinTech & Innovation': 'Fintech e innovación',
      'Sarraff & KRNT': 'Sarraff y KRNT',
    },
  },
};
