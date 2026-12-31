import type { Metadata } from 'next';
import styles from '@/components/partner/partner.module.css';
import DriverPanel from './DriverPanel';

export const metadata: Metadata = {
  title: 'Driver Status',
  robots: { index: false, follow: false },
};

export default async function DriverPage({
  searchParams,
}: {
  searchParams: Promise<{ registered?: string }>;
}) {
  const { registered } = await searchParams;

  return (
    <div className={styles.page}>
      <h1>Driver status</h1>
      <p className={styles.lead}>Tell us where you are today and whether you are free.</p>
      <DriverPanel registered={registered === '1'} />
    </div>
  );
}
