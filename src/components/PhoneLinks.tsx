'use client';

import { useContact } from '@/context/ContactContext';
import { telHref } from '@/lib/seo';

/** The contact numbers as "first / second". Each number dials itself. */
export default function PhoneLinks({ className }: { className?: string }) {
  const { contact } = useContact();

  return (
    <span suppressHydrationWarning>
      <a href={telHref(contact.phone)} className={className} suppressHydrationWarning>
        {contact.phone}
      </a>
      {contact.phone2 && (
        <>
          {' / '}
          <a href={telHref(contact.phone2)} className={className}>
            {contact.phone2}
          </a>
        </>
      )}
    </span>
  );
}
