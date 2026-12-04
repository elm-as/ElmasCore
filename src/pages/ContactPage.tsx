import React from 'react';
import ContactGuestbookSection from '../domains/portfolio/sections/ContactGuestbookSection';
import { useSeo } from '../domains/seo/use-seo';

/**
 * Dedicated Contact & Supabase Guestbook tab.
 */
export default function ContactPage() {
  useSeo({
    title: 'Contact & Livre d’or | ElmasCore',
    description:
      'Prendre contact avec Elmas Tresor Oulobo et le studio ElmasCore ou laisser une note dans le livre d’or Supabase.',
    keywords: ['Contact ElmasCore', 'Elmas Tresor Oulobo', 'Livre d’or'],
  });

  return <ContactGuestbookSection />;
}
