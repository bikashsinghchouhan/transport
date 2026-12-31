'use client';

import { useEffect, useState } from 'react';
import styles from './registrations.module.css';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

function toBytes(base64Url: string) {
  const base64 = (base64Url + '='.repeat((4 - (base64Url.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(window.atob(base64), (c) => c.charCodeAt(0));
}

async function api(method: string, body?: object) {
  const res = await fetch('/api/admin/push', {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Request failed');
  return data;
}

/** Turns web push alerts on or off for this browser. */
export default function PushAlerts() {
  const [supported, setSupported] = useState(true);
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) {
      setSupported(false);
      return;
    }
    navigator.serviceWorker
      .register(`${basePath}/sw.js`)
      .then((registration) => registration.pushManager.getSubscription())
      .then(async (subscription) => {
        if (!subscription) return;
        // Save again in case the database no longer has this device.
        await api('POST', { subscription: subscription.toJSON() });
        setEnabled(true);
      })
      .catch(() => setMessage('Could not check notification status.'));
  }, []);

  const run = async (action: () => Promise<string>) => {
    setBusy(true);
    setMessage('');
    try {
      setMessage(await action());
    } catch (err: any) {
      setMessage(err.message || 'Could not change notifications.');
    } finally {
      setBusy(false);
    }
  };

  const enable = () =>
    run(async () => {
      if ((await Notification.requestPermission()) !== 'granted') {
        return 'Notifications are blocked. Allow them for this site in the browser settings.';
      }
      const { publicKey } = await api('GET');
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: toBytes(publicKey),
      });
      await api('POST', { subscription: subscription.toJSON() });
      setEnabled(true);
      return 'Alerts are on for this device.';
    });

  const disable = () =>
    run(async () => {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await api('DELETE', { endpoint: subscription.endpoint });
        await subscription.unsubscribe();
      }
      setEnabled(false);
      return 'Alerts are off for this device.';
    });

  const test = () =>
    run(async () => {
      const { sent } = await api('POST', { test: true });
      return `Test alert sent to ${sent} device(s).`;
    });

  // iPhone and iPad allow push only for a site added to the Home Screen.
  if (!supported) {
    return (
      <p className={styles.hint}>
        This browser cannot receive alerts. On iPhone, tap Share, then Add to Home Screen, and open the app from there.
      </p>
    );
  }

  return (
    <div className={styles.push}>
      <div className={styles.pushRow}>
        <span>
          <strong>Lock screen alerts</strong>
          <span className={styles.hint}>{enabled ? 'On for this device' : 'Off for this device'}</span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label="Lock screen alerts"
          className={styles.switch}
          disabled={busy}
          onClick={enabled ? disable : enable}
        />
      </div>
      {enabled && (
        <button type="button" className={styles.linkButton} disabled={busy} onClick={test}>
          Send test alert
        </button>
      )}
      {message && <p className={styles.hint} role="status">{message}</p>}
    </div>
  );
}
