'use client';

import React from 'react';
import Link from 'next/link';
import { Phone, MapPin, Truck } from 'lucide-react';
import { useContact } from '@/context/ContactContext';
import { telHref } from '@/lib/seo';
import styles from './Footer.module.css';

export default function Footer() {
  const { contact } = useContact();
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.glowOverlay}></div>
      <div className={styles.container}>
        <div className={styles.grid}>
          {/* Brand Info */}
          <div className={styles.brand}>
            <Link href="/" className={styles.logo}>
              <Truck size={24} className={styles.truckIcon} />
              <span>B2 <span className="text-gradient">Transport</span></span>
            </Link>
            <p className={styles.desc}>
              Packers and movers and goods transport based in Ranchi, serving all districts of Jharkhand and neighbouring states.
            </p>
            <div className={styles.contactList}>
              <a href={telHref(contact.phone)} className={styles.contactItem} suppressHydrationWarning>
                <Phone size={16} />
                <span suppressHydrationWarning>+91-{contact.phone}</span>
              </a>
              {contact.phone2 && (
                <a href={telHref(contact.phone2)} className={styles.contactItem}>
                  <Phone size={16} />
                  <span>+91-{contact.phone2}</span>
                </a>
              )}
              <div className={styles.contactItem}>
                <MapPin size={16} />
                <span suppressHydrationWarning>{contact.address}</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className={styles.linksGroup}>
            <h3 className={styles.title}>Services</h3>
            <ul className={styles.list}>
              <li><Link href="/#services" className={styles.link}>Home Shifting &amp; Packing</Link></li>
              <li><Link href="/#services" className={styles.link}>Office &amp; Shop Shifting</Link></li>
              <li><Link href="/services/goods-transport-ranchi" className={styles.link}>Goods Transport</Link></li>
              <li><Link href="/services/interstate-shifting-ranchi" className={styles.link}>Interstate Shifting</Link></li>
              <li><Link href="/services/house-shifting-van-ranchi" className={styles.link}>House Shifting Van Ranchi</Link></li>
              <li><Link href="/services/bike-car-transport-ranchi" className={styles.link}>Bike &amp; Car Transport</Link></li>
              <li><Link href="/vans" className={styles.link}>Find a Van</Link></li>
              <li><Link href="/register-van" className={styles.link}>Register Your Van</Link></li>
              <li><Link href="/driver" className={styles.link}>Driver Login</Link></li>
            </ul>
          </div>

          {/* Popular Locations */}
          <div className={styles.linksGroup}>
            <h3 className={styles.title}>Service Areas</h3>
            <div className={styles.locationsGrid}>
              <ul className={styles.list}>
                <li><Link href="/locations/ranchi" className={styles.link}>Ranchi (HQ)</Link></li>
                <li><Link href="/locations/jamshedpur" className={styles.link}>Jamshedpur</Link></li>
                <li><Link href="/locations/dhanbad" className={styles.link}>Dhanbad</Link></li>
                <li><Link href="/locations/bokaro" className={styles.link}>Bokaro Steel City</Link></li>
              </ul>
              <ul className={styles.list}>
                <li><Link href="/locations/hazaribagh" className={styles.link}>Hazaribagh</Link></li>
                <li><Link href="/locations/deoghar" className={styles.link}>Deoghar</Link></li>
                <li><Link href="/locations/giridih" className={styles.link}>Giridih</Link></li>
                <li><Link href="/locations/ramgarh" className={styles.link}>Ramgarh</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className={styles.bottom}>
          <p className={styles.copy}>
            &copy; {currentYear} B2 Transport. All Rights Reserved. Ranchi, Jharkhand.
          </p>
          {/* Staff access. nofollow: admin pages are noindex and blocked in robots.txt. */}
          <Link href="/admin/login" rel="nofollow" prefetch={false} className={styles.adminLink}>
            Admin Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
