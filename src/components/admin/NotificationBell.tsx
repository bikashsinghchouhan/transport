'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, Truck } from 'lucide-react';
import { PARTNERS_CHANGED, announcePartnersChanged } from './partnerEvents';
import PushAlerts from './PushAlerts';
import styles from './registrations.module.css';

interface Item {
  _id: string;
  driverName: string;
  vehicleType: string;
  baseCity: string;
  baseState: string;
  seenByAdmin: boolean;
  createdAt: string;
}

export function timeAgo(value: string) {
  const minutes = Math.floor((Date.now() - new Date(value).getTime()) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} h ago`;
  return new Date(value).toLocaleDateString('en-IN');
}

/** Header bell: new van registrations and the push alert switch. */
export default function NotificationBell({ onOpen }: { onOpen: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  const [items, setItems] = useState<Item[]>([]);
  const boxRef = useRef<HTMLDivElement>(null);
  const lastCount = useRef(0);

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/partners?feed=1');
      const data = await res.json();
      if (!data.success) return;
      // A new van arrived, so an open list should reload too.
      if (data.count > lastCount.current) announcePartnersChanged();
      lastCount.current = data.count;
      setCount(data.count);
      setItems(data.items);
    } catch {
      // Keep what is shown; the next poll retries.
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 30000);
    const onPush = (event: MessageEvent) => {
      if (event.data?.type === PARTNERS_CHANGED) load();
    };
    window.addEventListener(PARTNERS_CHANGED, load);
    navigator.serviceWorker?.addEventListener('message', onPush);
    return () => {
      clearInterval(timer);
      window.removeEventListener(PARTNERS_CHANGED, load);
      navigator.serviceWorker?.removeEventListener('message', onPush);
    };
  }, [load]);

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      const outside = event instanceof KeyboardEvent ? event.key === 'Escape' : !boxRef.current?.contains(event.target as Node);
      if (outside) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  const markAll = async () => {
    await fetch('/api/admin/partners', { method: 'PATCH' });
    announcePartnersChanged();
  };

  return (
    <div ref={boxRef} className={styles.bellBox}>
      <button
        type="button"
        className={styles.bellButton}
        aria-label={`Notifications, ${count} unread`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Bell size={18} />
        {count > 0 && <span className={styles.bellCount}>{count > 99 ? '99+' : count}</span>}
      </button>

      {/* Kept mounted so the push subscription is refreshed on every visit. */}
      <div className={styles.dropdown} hidden={!open}>
        <div className={styles.dropHead}>
          <strong>Notifications</strong>
          {count > 0 && <button type="button" className={styles.linkButton} onClick={markAll}>Mark all read</button>}
        </div>

        <div className={styles.dropList}>
          {items.length === 0 && <p className={styles.dropEmpty}>No notifications yet.</p>}
          {items.map((item) => (
            <button
              key={item._id}
              type="button"
              className={`${styles.dropItem} ${item.seenByAdmin ? '' : styles.unread}`}
              onClick={() => {
                setOpen(false);
                onOpen(item._id);
              }}
            >
              <span className={styles.avatar}><Truck size={16} /></span>
              <span className={styles.dropText}>
                <strong>New {item.vehicleType} in {item.baseCity}</strong>
                <span>{item.driverName} · {item.baseState} · {timeAgo(item.createdAt)}</span>
              </span>
            </button>
          ))}
        </div>

        <div className={styles.dropFoot}>
          <PushAlerts />
        </div>
      </div>
    </div>
  );
}
