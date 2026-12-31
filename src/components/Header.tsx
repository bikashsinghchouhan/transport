'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Phone, Menu, X, ArrowRight, MessageSquare } from 'lucide-react';
import { useContact } from '@/context/ContactContext';
import { telHref } from '@/lib/seo';
import ThemeToggle from './ThemeToggle';
import PhoneLinks from './PhoneLinks';
import styles from './Header.module.css';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/services/house-shifting-van-ranchi', label: 'Shifting Van & Rates' },
  { href: '/vans', label: 'Find a Van' },
  { href: '/register-van', label: 'Register Van' },
];

const DRAWER_LINKS = [...NAV_LINKS, { href: '/driver', label: 'Driver Login' }];

export default function Header() {
  const { contact } = useContact();
  const [isOpen, setIsOpen] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [collapsed, setCollapsed] = useState(false); // phones: logo row hidden
  const pathname = usePathname();
  const stripRef = useRef<HTMLElement>(null);

  // Keep the current page's link visible in the mobile strip, without moving the page.
  useEffect(() => {
    const strip = stripRef.current;
    const active = strip?.querySelector<HTMLElement>('[aria-current="page"]');
    if (strip && active) {
      strip.scrollLeft = active.offsetLeft - (strip.clientWidth - active.offsetWidth) / 2;
    }
  }, [pathname]);
  useEffect(() => {
    let lastY = window.scrollY;
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      // Scrolling down hides the logo row, scrolling up brings it back.
      // Moves of a few pixels are ignored so it does not flicker.
      if (y <= 80) setCollapsed(false);
      else if (Math.abs(y - lastY) > 6) setCollapsed(y > lastY);
      else return;
      lastY = y;
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleOpenDrawer = () => {
    setIsOpen(true);
    setTimeout(() => {
      setAnimateIn(true);
    }, 20);
  };

  const handleCloseDrawer = () => {
    setAnimateIn(false);
    setTimeout(() => {
      setIsOpen(false);
    }, 300);
  };

  return (
    <header className={`${styles.header} ${scrolled ? styles.scrolled : ''} ${collapsed ? styles.collapsed : ''}`}>
      {/* Top Call Bar for Mobile Devices */}
      <div className={styles.topNoticeBar}>
        <Phone size={13} />
        <span>Call for Booking:</span>
        <strong>
          <PhoneLinks className={styles.topNoticeLink} />
        </strong>
      </div>

      <div className={styles.container}>
        <Link href="/" className={styles.logo}>
          <div className={styles.logoIcon}>
            <img
              src={`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/b2transport_logo_circle.png`}
              alt="B2 Transport Logo"
              width={40}
              height={40}
              className={styles.logoImg}
            />
            <div className={styles.logoGlow}></div>
          </div>
          <span className={styles.logoText}>
            B2 <span className="text-gradient">Transport</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className={styles.desktopNav}>
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={styles.navLink}
              aria-current={pathname === href ? 'page' : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className={styles.actions}>
          <a href={telHref(contact.phone)} className={`${styles.headerPhoneBtn} btn-neon`} suppressHydrationWarning>
            <Phone size={14} />
            <span className={styles.phoneText} suppressHydrationWarning>{contact.phone}</span>
          </a>
          {contact.phone2 && (
            <a href={telHref(contact.phone2)} className={`${styles.headerPhoneBtn} ${styles.secondPhoneBtn} btn-neon`}>
              <Phone size={14} />
              <span className={styles.phoneText}>{contact.phone2}</span>
            </a>
          )}
          <ThemeToggle className={styles.themeToggle} />
          <button
            className={styles.mobileMenuBtn}
            onClick={isOpen ? handleCloseDrawer : handleOpenDrawer}
            aria-label="Toggle Navigation Menu"
          >
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile: page links in a strip that scrolls sideways */}
      <nav ref={stripRef} className={styles.mobileStrip} aria-label="Pages">
        {DRAWER_LINKS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={styles.stripLink}
            aria-current={pathname === href ? 'page' : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>

      {/* RIGHT SIDEBAR DRAWER FOR MOBILE */}
      {isOpen && (
        <>
          <div
            className={`${styles.drawerOverlay} ${animateIn ? styles.drawerOverlayOpen : ''}`}
            onClick={handleCloseDrawer}
          />
          <aside className={`${styles.drawerSidebar} ${animateIn ? styles.drawerSidebarOpen : ''}`}>
            <div>
              <div className={styles.drawerHeader}>
                <img
                  src={`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/b2transport_logo_circle.png`}
                  alt="B2 Transport Logo"
                  width={36}
                  height={36}
                  className={styles.drawerLogoImg}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className={styles.drawerBrandTitle}>B2 Transport</div>
                  <div className={styles.drawerBrandSubtitle}>Jharkhand Transit Hub</div>
                </div>
                <button onClick={handleCloseDrawer} className={styles.closeBtn} aria-label="Close menu">
                  <X size={18} />
                </button>
              </div>

              <nav className={styles.drawerNav}>
                {DRAWER_LINKS.map(({ href, label }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={handleCloseDrawer}
                    className={styles.drawerNavLink}
                    aria-current={pathname === href ? 'page' : undefined}
                  >
                    <span>{label}</span>
                    <ArrowRight size={16} style={{ opacity: 0.6 }} />
                  </Link>
                ))}
              </nav>
            </div>

            <div className={styles.drawerFooter}>
              <div className={styles.drawerThemeRow}>
                <span>Dark / Light Mode</span>
                <ThemeToggle className={styles.themeToggle} />
              </div>
              <a href={telHref(contact.phone)} className="btn-neon" onClick={handleCloseDrawer} style={{ width: '100%', justifyContent: 'center' }}>
                <Phone size={18} />
                <span>Call Now: {contact.phone}</span>
              </a>
              {contact.phone2 && (
                <a href={telHref(contact.phone2)} className="btn-neon" onClick={handleCloseDrawer} style={{ width: '100%', justifyContent: 'center' }}>
                  <Phone size={18} />
                  <span>Call Now: {contact.phone2}</span>
                </a>
              )}
              <a href={`https://wa.me/${contact.whatsapp}?text=Hello%20B2%20Transport,%20I%20want%20to%20book%20a%20vehicle.`} target="_blank" rel="noopener noreferrer" className="btn-secondary" onClick={handleCloseDrawer} style={{ width: '100%', justifyContent: 'center' }}>
                <MessageSquare size={18} />
                <span>WhatsApp Booking</span>
              </a>
            </div>
          </aside>
        </>
      )}
    </header>
  );
}
