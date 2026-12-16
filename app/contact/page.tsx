import type { Metadata } from 'next';
import PageShell from '@/components/chrome/PageShell';
import { pageMetadata } from '@/lib/site';
import ContactList from '@/components/contact/ContactList';
import ContactForm from '@/components/contact/ContactForm';
import styles from './contact.module.css';

export const metadata: Metadata = pageMetadata('Contact', 'Contact Dilpreet Singh about a website, a Shopify build or a freelance collaboration.', '/contact');

export default function Contact() {
  return (
    <PageShell eyebrow="CH.04 / GET IN TOUCH" title="Let's build something.">
      <div className={styles.grid}>
        <div>
          <p className={styles.alias}>I&apos;m Dilpreet Singh, also known as Legion.</p>
          <p className={styles.lead}>
            Currently available for freelance projects and collaborations — Shopify stores, React/Next.js builds, and
            interactive front-ends. Send a message below or reach out directly.
          </p>
          <ContactList />
        </div>
        <div>
          <ContactForm />
        </div>
      </div>
    </PageShell>
  );
}
