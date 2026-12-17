"use client";
// components/FAQ/FaqPage.tsx
import { useEffect, useState } from 'react';
import Head from 'next/head';
import styles from './index.module.css'; // Import CSS Module
import ButtonFaq from '@/components/ButtonElement/ButtonFaq';
import Link from 'next/link';
// --- Data for the FAQ items ---
const faqData = [
    {
      id: 1,
      question: 'What is a Decentralized Exchange (DEX)?',
      answer:'A Decentralized Exchange (DEX) is a peer-to-peer marketplace where cryptocurrency traders make transactions directly with one another. DEXs are non-custodial, meaning a user remains in control of their private keys when transacting on a DEX platform.',
    },
    {
      id: 2,
      question: 'How is this DEX different from a Centralized Exchange (CEX)?',
      answer:
        'Unlike Centralized Exchanges (CEXs) like Binance or Coinbase, our DEX does not hold your funds or personal data. All trades are executed via smart contracts directly from your wallet. This provides greater security, privacy, and control over your assets.',
    },
    {
      id: 3,
      question: 'What wallet can I use to connect?',
      answer:
        'You can connect to our DEX using any Web3-compatible wallet. We recommend popular wallets such as MetaMask, Trust Wallet, or Ledger for the best experience. Simply click the "Connect Wallet" button to get started.',
    },
    {
      id: 4,
      question: 'What are "gas fees" and why do I have to pay them?',
      answer:
        'Gas fees are transaction fees paid to network validators to process and validate your transaction on the blockchain. These fees are not collected by our DEX but are a fundamental part of the underlying blockchain (e.g., BinanceSmartChain). Fee amounts vary based on network congestion.',
    },
    {
      id: 5,
      question: 'Is trading on a DEX secure?',
      answer:
        'Security is our top priority. Sarraff is non-custodial: trades execute through public smart contracts directly from your wallet, and we never hold your funds or keys. No third-party audit of Sarraff\'s own contracts has been published yet, so always verify token and contract addresses before trading. Never share your private key or seed phrase with anyone.',
    },
    {
      id: 6,
      question: 'How do I start trading?',
      answer:'1. Connect your Web3 wallet. 2. Make sure you have the native currency of the blockchain (e.g., BNB) in your wallet for gas fees. 3. Select the tokens you wish to swap. 4. Approve the token interaction (if it\'s your first time). 5. Confirm the swap transaction in your wallet.',
    },
];


// Phase 2: Persian FAQ (same six items, same structure).
const faqDataFa = [
    {
      id: 1,
      question: 'صرافی غیرمتمرکز (DEX) چیست؟',
      answer:'صرافی غیرمتمرکز یک بازار همتا‌به‌همتاست که در آن معامله‌گران ارز دیجیتال مستقیم با یکدیگر معامله می‌کنند. صرافی‌های غیرمتمرکز غیرحضانتی‌اند؛ یعنی کاربر در تمام مدت معامله کنترل کلیدهای خصوصی خود را در دست دارد.',
    },
    {
      id: 2,
      question: 'این صرافی غیرمتمرکز چه تفاوتی با صرافی متمرکز (CEX) دارد؟',
      answer:
        'برخلاف صرافی‌های متمرکز مانند بایننس یا کوین‌بیس، صرافی غیرمتمرکز ما وجوه یا داده‌های شخصی شما را نگه نمی‌دارد. همه معاملات از طریق قراردادهای هوشمند و مستقیم از کیف پول شما انجام می‌شوند. این یعنی امنیت، حریم خصوصی و کنترل بیشتر بر دارایی‌هایتان.',
    },
    {
      id: 3,
      question: 'با چه کیف پولی می‌توانم وصل شوم؟',
      answer:
        'با هر کیف پول سازگار با وب۳ می‌توانید به صرافی غیرمتمرکز ما وصل شوید. کیف پول‌های محبوبی مانند متامسک، تراست ولت یا لجر را برای بهترین تجربه پیشنهاد می‌کنیم. کافی است روی دکمه «اتصال کیف پول» کلیک کنید.',
    },
    {
      id: 4,
      question: '«کارمزد گس» چیست و چرا باید آن را بپردازم؟',
      answer:
        'کارمزد گس هزینه‌ای است که به اعتبارسنج‌های شبکه برای پردازش و تأیید تراکنش شما روی بلاکچین پرداخت می‌شود. این کارمزد را صرافی ما دریافت نمی‌کند؛ بخش اساسی خود بلاکچین است (مثلاً زنجیره هوشمند بایننس). مبلغ آن بسته به شلوغی شبکه تغییر می‌کند.',
    },
    {
      id: 5,
      question: 'آیا معامله در صرافی غیرمتمرکز امن است؟',
      answer:
        'امنیت اولویت اصلی ماست. صراف غیرحضانتی است: معاملات از طریق قراردادهای هوشمند عمومی و مستقیم از کیف پول شما انجام می‌شوند و ما هرگز وجوه یا کلیدهای شما را نگه نمی‌داریم. هنوز حسابرسی شخص ثالثی برای قراردادهای خود صراف منتشر نشده است، پس همیشه پیش از معامله آدرس توکن و قرارداد را بررسی کنید. هرگز کلید خصوصی یا عبارت بازیابی خود را با کسی به اشتراک نگذارید.',
    },
    {
      id: 6,
      question: 'چطور معامله را شروع کنم؟',
      answer:'۱. کیف پول وب۳ خود را وصل کنید. ۲. مطمئن شوید ارز بومی بلاکچین (مثلاً BNB) برای کارمزد گس در کیف پولتان دارید. ۳. توکن‌هایی را که می‌خواهید سواپ کنید انتخاب کنید. ۴. در صورت نیاز، تعامل توکن را تأیید کنید. ۵. تراکنش سواپ را در کیف پولتان تأیید کنید.',
    },
];

// Russian FAQ (same six items, same structure).
const faqDataRu = [
    {
      id: 1,
      question: 'Что такое децентрализованная биржа (DEX)?',
      answer:'Децентрализованная биржа (DEX) — это одноранговая площадка, где трейдеры криптовалют совершают сделки напрямую друг с другом. DEX некастодиальны: пользователь сохраняет контроль над своими приватными ключами во время сделок на платформе.',
    },
    {
      id: 2,
      question: 'Чем эта DEX отличается от централизованной биржи (CEX)?',
      answer:
        'В отличие от централизованных бирж (CEX), таких как Binance или Coinbase, наша DEX не хранит ваши средства и личные данные. Все сделки исполняются через смарт-контракты напрямую из вашего кошелька. Это даёт больше безопасности, приватности и контроля над активами.',
    },
    {
      id: 3,
      question: 'Какой кошелёк можно подключить?',
      answer:
        'К нашей DEX можно подключить любой Web3-кошелёк. Для лучшего опыта рекомендуем популярные кошельки, такие как MetaMask, Trust Wallet или Ledger. Просто нажмите кнопку «Подключить кошелёк», чтобы начать.',
    },
    {
      id: 4,
      question: 'Что такое «комиссии за газ» и почему их нужно платить?',
      answer:
        'Комиссии за газ — это плата валидаторам сети за обработку и подтверждение вашей транзакции в блокчейне. Эти комиссии взимает не наша DEX: они являются фундаментальной частью самого блокчейна (например, BNB Chain). Размер комиссий зависит от загрузки сети.',
    },
    {
      id: 5,
      question: 'Безопасна ли торговля на DEX?',
      answer:
        'Безопасность — наш главный приоритет. Sarraff некастодиальна: сделки исполняются через публичные смарт-контракты напрямую из вашего кошелька, и мы никогда не храним ваши средства или ключи. Сторонний аудит собственных контрактов Sarraff пока не опубликован, поэтому всегда проверяйте адреса токенов и контрактов перед сделкой. Никогда не сообщайте никому свой приватный ключ или сид-фразу.',
    },
    {
      id: 6,
      question: 'Как начать торговлю?',
      answer:'1. Подключите Web3-кошелёк. 2. Убедитесь, что на кошельке есть нативная валюта блокчейна (например, BNB) для комиссий за газ. 3. Выберите токены для обмена. 4. При первом использовании подтвердите взаимодействие с токеном. 5. Подтвердите транзакцию обмена в кошельке.',
    },
];

const FaqPage = () => {
  const [openId, setOpenId] = useState<number | null>(null);
  const [lang, setLang] = useState<'en' | 'fa' | 'ru'>('en');

  // Follow the stored site language (set on the DEX page).
  useEffect(() => {
    if (document.documentElement.lang === 'fa') setLang('fa');
    if (document.documentElement.lang === 'ru') setLang('ru');
  }, []);

  const items = lang === 'fa' ? faqDataFa : lang === 'ru' ? faqDataRu : faqData;

  const toggleFaq = (id: number) => {
    setOpenId(openId === id ? null : id);
  };

  // --- SEO: JSON-LD Structured Data for FAQPage ---
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(item => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        // CORRECTED: Using '\\n' to find newlines
      // The new, more robust replacement
text: item.answer.replace(new RegExp('\\n', 'g'), '<br>'),
      },
    })),
  };

  return (
    <>
      <Head>
        <title>FAQ - Our Decentralized Exchange</title>
        <meta name="description" content="Find answers to common questions about our DEX, including security, fees, and how to get started." />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      </Head>

      <div className={styles.faqContainer}>
        <h1 className={styles.faqTitle}>{lang === 'fa' ? 'پرسش‌های متداول' : lang === 'ru' ? 'Частые вопросы' : 'Frequently Asked Questions'}</h1>
        <div className={styles.faqList}>
          {items.map(item => (
            <div key={item.id} className={styles.faqItem}>
              <button className={styles.faqQuestion} onClick={() => toggleFaq(item.id)}>
                <span>{item.question}</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  width="24"
                  height="24"
                  // Using template literal to combine classes from CSS module
                  className={`${styles.faqIcon} ${openId === item.id ? styles.open : ''}`}
                >
                  <path fill="none" d="M0 0h24v24H0z" />
                  <path d="M12 13.172l4.95-4.95 1.414 1.414L12 16 5.636 9.636 7.05 8.222z" />
                </svg>
              </button>
              <div className={`${styles.faqAnswer} ${openId === item.id ? styles.open : ''}`}>
                <div className={styles.faqAnswerContent}>
                  <p>{item.answer}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
         <div className={styles.buttonfaq}>
          <Link href="/">
      <ButtonFaq
      text={lang === 'fa' ? 'خانه' : lang === 'ru' ? 'Главная' : 'Home'}
      />
      </Link>
        </div>
      </div>
    </>
  );
};

export default FaqPage;