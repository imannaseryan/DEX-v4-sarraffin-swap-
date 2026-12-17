"use client";

import { SiteShell } from '@/components/Site/SiteHeader';
import { usePrefs } from '@/components/Site/prefs';
import styles from './developer.module.css';

const COPY = {
  en: {
    title: 'Developer',
    badge: 'Coming soon',
    body: 'A developer API and integration documentation for builders are in preparation. When they are ready, this page will carry the API reference, integration guides, and the terms of use. Until then, the swap interface on the home page is the supported way to use Sarraff.',
  },
  fa: {
    title: 'توسعه‌دهنده',
    badge: 'به‌زودی',
    body: 'API توسعه‌دهندگان و مستندات یکپارچه‌سازی برای سازندگان در حال آماده‌سازی است. وقتی آماده شوند، این صفحه مرجع API، راهنمای یکپارچه‌سازی و شرایط استفاده را در بر خواهد گرفت. تا آن زمان، رابط سواپ در صفحه اصلی راه پشتیبانی‌شده استفاده از صراف است.',
  },
  ru: {
    title: 'Разработчикам',
    badge: 'Скоро',
    body: 'API для разработчиков и документация по интеграции для создателей продуктов находятся в подготовке. Когда они будут готовы, эта страница будет содержать справочник API, руководства по интеграции и условия использования. До тех пор поддерживаемый способ использования Sarraff — интерфейс обмена на главной странице.',
  },
} as const;

export default function DeveloperRoute() {
  const { lang } = usePrefs();
  const c = COPY[lang];
  return (
    <SiteShell active="developer">
      <div className={styles.wrap}>
        <div className={styles.panel}>
          <span className={styles.badge}>{c.badge}</span>
          <h1>{c.title}</h1>
          <p>{c.body}</p>
        </div>
      </div>
    </SiteShell>
  );
}
