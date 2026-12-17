import type { Metadata } from 'next';
import { FAQ, faqLd } from '@/lib/faq';
import { absUrl, breadcrumbLd, organizationLd, pageMetadata } from '@/lib/seo';
import FaqClient from '../../faq/FaqClient';
import { jsonLdScript } from '@/lib/jsonLd';

export const metadata: Metadata = pageMetadata({
  lang: 'ru',
  rest: 'faq',
  title: FAQ.ru.metaTitle,
  description: FAQ.ru.metaDescription,
  langs: ['en', 'fa', 'ru'],
});

export default function RuFaqPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript([
            organizationLd(),
            breadcrumbLd([
              { name: 'Sarraff', url: absUrl('/') },
              { name: 'Частые вопросы', url: absUrl('/ru/faq/') },
            ]),
            faqLd('ru'),
          ]).replace(/</g, '\\u003c'),
        }}
      />
      <FaqClient lang="ru" />
    </>
  );
}
