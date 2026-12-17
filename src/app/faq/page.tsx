import type { Metadata } from 'next';
import { FAQ, faqLd } from '@/lib/faq';
import { absUrl, breadcrumbLd, organizationLd, pageMetadata } from '@/lib/seo';
import FaqClient from './FaqClient';
import { jsonLdScript } from '@/lib/jsonLd';

export const metadata: Metadata = pageMetadata({
  lang: 'en',
  rest: 'faq',
  title: FAQ.en.metaTitle,
  description: FAQ.en.metaDescription,
  langs: ['en', 'fa', 'ru'],
});

export default function FaqPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript([
            organizationLd(),
            breadcrumbLd([
              { name: 'Sarraff', url: absUrl('/') },
              { name: 'FAQ', url: absUrl('/faq/') },
            ]),
            faqLd('en'),
          ]).replace(/</g, '\\u003c'),
        }}
      />
      <FaqClient lang="en" />
    </>
  );
}
