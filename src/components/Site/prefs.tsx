"use client";

// Chrome preferences (EN/FA/RU language + dark/light theme), shared
// by the DEX home and every subpage header. EN strings are the owner's
// originals; FA and RU translate the chrome. Defaults stay EN + dark.
import { useEffect, useState } from 'react';
import styles from '../HomePage/index.module.css';

export type UiLang = 'en' | 'fa' | 'ru';
export type UiTheme = 'dark' | 'light';

export const CHROME = {
  en: {
    home: 'Home', liquidity: 'Liquidity', minting: 'Minting', developer: 'Developer', faq: 'FAQ',
    pay: 'Pay', receive: 'Receive (Estimated)', available: 'Available', past24: 'Past 24 Hours',
    connectFirst: 'First connect your wallet', enterAmounts: 'Enter amounts to swap',
    noToken: 'No token found', dest: 'dest',
    selectToken: 'Select token', selectNetwork: 'Select network',
    payAmount: 'Pay amount', receiveAmount: 'Receive amount (estimated)', flip: 'Flip swap direction',
    language: 'Language', theme: 'Theme', light: 'Light', dark: 'Dark',
  },
  fa: {
    home: 'خانه', liquidity: 'نقدینگی', minting: 'ضرب توکن', developer: 'توسعه‌دهنده', faq: 'پرسش‌ها',
    pay: 'پرداخت', receive: 'دریافت (تخمینی)', available: 'موجودی', past24: '۲۴ ساعت گذشته',
    connectFirst: 'ابتدا کیف پول را وصل کنید', enterAmounts: 'مبلغ‌ها را وارد کنید',
    noToken: 'توکنی پیدا نشد', dest: 'مقصد',
    selectToken: 'انتخاب توکن', selectNetwork: 'انتخاب شبکه',
    payAmount: 'مبلغ پرداخت', receiveAmount: 'مبلغ دریافت (تخمینی)', flip: 'برعکس کردن جهت سواپ',
    language: 'زبان', theme: 'پوسته', light: 'روشن', dark: 'تیره',
  },
  ru: {
    home: 'Главная', liquidity: 'Ликвидность', minting: 'Создание токена', developer: 'Разработчикам', faq: 'Вопросы',
    pay: 'Отдаёте', receive: 'Получаете (оценка)', available: 'Доступно', past24: 'За 24 часа',
    connectFirst: 'Сначала подключите кошелёк', enterAmounts: 'Введите суммы для обмена',
    noToken: 'Токен не найден', dest: 'назначение',
    selectToken: 'Выбрать токен', selectNetwork: 'Выбрать сеть',
    payAmount: 'Сумма отдачи', receiveAmount: 'Сумма получения (оценка)', flip: 'Поменять направление обмена',
    language: 'Язык', theme: 'Тема', light: 'Светлая', dark: 'Тёмная',
  },
} as const;

export function usePrefs() {
  const [lang, setLang] = useState<UiLang>('en');
  const [theme, setTheme] = useState<UiTheme>('dark');

  // Sync from the pre-paint script (stored prefs / ?lang=&theme=), then
  // persist every change. Defaults remain EN + dark (owner's original).
  useEffect(() => {
    const d = document.documentElement;
    if (d.lang === 'fa' || d.lang === 'en' || d.lang === 'ru') setLang(d.lang);
    if (d.dataset.theme === 'light' || d.dataset.theme === 'dark') setTheme(d.dataset.theme);
    try {
      const q = new URLSearchParams(window.location.search);
      const ql = q.get('lang');
      const qt = q.get('theme');
      if (ql === 'fa' || ql === 'en' || ql === 'ru') window.localStorage.setItem('sarraff-lang', ql);
      if (qt === 'light' || qt === 'dark') window.localStorage.setItem('sarraff-theme', qt);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const applyLang = (l: UiLang) => {
    setLang(l);
    const d = document.documentElement;
    d.lang = l;
    d.dir = l === 'fa' ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem('sarraff-lang', l);
    } catch {
      /* ignore */
    }
  };

  const applyTheme = (th: UiTheme) => {
    setTheme(th);
    document.documentElement.dataset.theme = th;
    try {
      window.localStorage.setItem('sarraff-theme', th);
    } catch {
      /* ignore */
    }
  };

  return { lang, theme, applyLang, applyTheme };
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

export function Prefs({
  lang, theme, onLang, onTheme,
}: {
  lang: UiLang; theme: UiTheme;
  onLang: (l: UiLang) => void; onTheme: (t: UiTheme) => void;
}) {
  const c = CHROME[lang];
  return (
    <div className={styles.prefs}>
      <div className={styles.seg} role="group" aria-label={c.language}>
        <button type="button" className={`${styles.segBtn} ${lang === 'en' ? styles.segBtnActive : ''}`} aria-pressed={lang === 'en'} onClick={() => onLang('en')}>
          EN
        </button>
        <button type="button" className={`${styles.segBtn} ${lang === 'fa' ? styles.segBtnActive : ''}`} aria-pressed={lang === 'fa'} onClick={() => onLang('fa')} lang="fa">
          فا
        </button>
        <button type="button" className={`${styles.segBtn} ${lang === 'ru' ? styles.segBtnActive : ''}`} aria-pressed={lang === 'ru'} onClick={() => onLang('ru')} lang="ru">
          RU
        </button>
      </div>
      <div className={styles.seg} role="group" aria-label={c.theme}>
        <button type="button" className={`${styles.segBtn} ${theme === 'light' ? styles.segBtnActive : ''}`} aria-pressed={theme === 'light'} aria-label={c.light} title={c.light} onClick={() => onTheme('light')}>
          <SunIcon />
        </button>
        <button type="button" className={`${styles.segBtn} ${theme === 'dark' ? styles.segBtnActive : ''}`} aria-pressed={theme === 'dark'} aria-label={c.dark} title={c.dark} onClick={() => onTheme('dark')}>
          <MoonIcon />
        </button>
      </div>
    </div>
  );
}
