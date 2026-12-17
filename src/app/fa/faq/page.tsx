import type { Metadata } from 'next';
import { FAQ, faqLd } from '@/lib/faq';
import { absUrl, breadcrumbLd, organizationLd, pageMetadata } from '@/lib/seo';
import FaqClient from '../../faq/FaqClient';
import { jsonLdScript } from '@/lib/jsonLd';

export const metadata: Metadata = pageMetadata({
  lang: 'fa',
  rest: 'faq',
  title: FAQ.fa.metaTitle,
  description: FAQ.fa.metaDescription,
  langs: ['en', 'fa', 'ru'],
});

export default function FaFaqPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript([
            organizationLd(),
            breadcrumbLd([
              { name: 'Sarraff', url: absUrl('/') },
              { name: 'پرسش‌های متداول', url: absUrl('/fa/faq/') },
            ]),
            faqLd('fa'),
          ]).replace(/</g, '\\u003c'),
        }}
      />
      <FaqClient lang="fa" />
    </>
  );
}
