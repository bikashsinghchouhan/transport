import type { Metadata } from 'next';
import { Truck } from 'lucide-react';
import { pageMetadata } from '@/lib/seo';
import styles from '@/components/partner/partner.module.css';
import RegisterForm from './RegisterForm';

export const metadata: Metadata = pageMetadata({
  title: 'Register Your Van | B2 Transport',
  description:
    'Van and truck owners and drivers: register your vehicle with B2 Transport, choose your service areas and get booking calls.',
  path: '/register-van',
});

export default function RegisterVanPage() {
  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <span className={styles.eyebrow}><Truck size={15} /> For van owners and drivers</span>
        <h1>Register your <span className="text-gradient">van</span></h1>
        <p>Add your van and the areas you serve, then get booking calls from B2 Transport.</p>
        <ol className={styles.steps}>
          <li><b>1</b> Fill the details</li>
          <li><b>2</b> Set your PIN</li>
          <li><b>3</b> Mark Available daily</li>
        </ol>
      </header>
      <RegisterForm />
    </div>
  );
}
