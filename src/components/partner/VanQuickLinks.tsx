import Link from 'next/link';
import { ArrowRight, PlusCircle, Search } from 'lucide-react';
import styles from './quickLinks.module.css';

const LINKS = [
  { href: '/vans', Icon: Search, title: 'Find a Van', text: 'See vans by city with today’s availability.' },
  { href: '/register-van', Icon: PlusCircle, title: 'Register Your Van', text: 'Own or drive a van? Join and get bookings.' },
];

export default function VanQuickLinks() {
  return (
    <nav className={`container ${styles.wrap}`} aria-label="Van quick links">
      {LINKS.map(({ href, Icon, title, text }) => (
        <Link key={href} href={href} className={`glass-panel ${styles.card}`}>
          <span className={styles.icon}><Icon size={22} /></span>
          <span className={styles.text}>
            <strong>{title}</strong>
            <span>{text}</span>
          </span>
          <ArrowRight size={18} className={styles.arrow} />
        </Link>
      ))}
    </nav>
  );
}
