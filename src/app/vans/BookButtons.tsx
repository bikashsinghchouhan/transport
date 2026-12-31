'use client';

import { useContact } from '@/context/ContactContext';
import { telHref } from '@/lib/seo';

// Always the company's numbers. Driver contacts are never sent to this page.
export default function BookButtons({ enquiry }: { enquiry: string }) {
  const { contact } = useContact();
  const whatsapp = contact.whatsapp.replace(/\D/g, '');

  return (
    <>
      <a className="btn-neon" href={telHref(contact.phone)} suppressHydrationWarning>Book this van</a>
      <a
        className="btn-secondary"
        href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(enquiry)}`}
        target="_blank"
        rel="noopener noreferrer"
        suppressHydrationWarning
      >
        WhatsApp
      </a>
    </>
  );
}
