"use client";

import { useEffect, useRef } from "react";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import { initAuthBridge } from "@/lib/auth-bridge";
import { isFirebaseConfigured } from "@/lib/firebase";
import { initFirestoreSync } from "@/lib/firestore-sync";
import { LEGACY_BODY_HTML } from "@/lib/legacy-body";
import {
  JSQR_CDN_URL,
  LEGACY_APP_SCRIPT,
  LEGACY_QRCODE_LIB,
} from "@/lib/legacy-scripts";
import type { LegacyWindow } from "@/types/legacy";

/** Load an external script; resolves on load AND on error so a missing
 *  CDN (offline) never blocks the app — the scanner just stays off. */
function loadExternalScript(src: string): Promise<void> {
  return new Promise((resolve) => {
    const el = document.createElement("script");
    el.src = src;
    el.async = false;
    el.onload = () => resolve();
    el.onerror = () => resolve();
    document.head.appendChild(el);
  });
}

/** Execute an inline classic script in global scope, in order. */
function runInlineScript(code: string): void {
  const el = document.createElement("script");
  el.textContent = code;
  document.head.appendChild(el);
}

/** Fill the live cloud-status line the extraction left in the page.
 *  The Firestore bridge updates the same line as sync state changes
 *  (see refreshCloudStatusUI in firestore-sync.ts). */
function updateCloudStatus(host: HTMLElement): void {
  const el = host.querySelector("[data-cloud-status]");
  if (!el) return;
  el.textContent = isFirebaseConfigured
    ? "☁️ Cloud: Firestore ready — sign in with Google to sync shops, orders & bonuses across devices"
    : "off — working locally on this device (add your Firebase config to switch it on)";
}

/**
 * Mounts the v79 legacy StoreHub app inside Next.js.
 *
 * The legacy demo is one HTML file: a stylesheet, body markup, and three
 * scripts (jsQR from a CDN, an inlined QRCode lib, the app itself). The
 * stylesheet is imported globally by the root layout; here the body markup
 * is injected into a container and the scripts are executed in order as
 * classic <script> tags, so their top-level `const`/`let`/`function`
 * declarations share one global scope exactly as they did in the single
 * file — all behaviour (20 shops, per-shop carts, Manage/packing,
 * referrals, role switching, offline queue) runs intact.
 *
 * This is the migration starting point: future work ports screens to React
 * components one at a time, and each ported screen deletes the matching
 * slice of the legacy markup/scripts.
 */
export default function StoreHubApp() {
  const hostRef = useRef<HTMLDivElement>(null);
  const bootedRef = useRef(false);

  useEffect(() => {
    // Idempotent: StrictMode re-runs effects in dev, and the legacy app
    // must only ever boot once per page.
    if (bootedRef.current) return;
    bootedRef.current = true;
    const host = hostRef.current;
    if (!host) return;

    const boot = async (): Promise<void> => {
      // 1. Mount the legacy DOM first — the app script queries elements
      //    at the top level as soon as it runs.
      host.innerHTML = LEGACY_BODY_HTML;

      // 2. Run the three scripts in their original order.
      await loadExternalScript(JSQR_CDN_URL);
      runInlineScript(LEGACY_QRCODE_LIB);
      runInlineScript(LEGACY_APP_SCRIPT);

      // 3. The legacy script listens for `window.load`, which already
      //    fired before this injection — replay the one thing it did.
      try {
        (window as unknown as LegacyWindow).updateShopListScroll?.();
      } catch {
        // Cosmetic only; never block boot.
      }

      // 4. Live status + Firebase bridges (both no-ops when unconfigured).
      updateCloudStatus(host);
      initAuthBridge();
      initFirestoreSync();
    };

    void boot();
    // No cleanup: this component is the whole page and never unmounts in
    // practice; removing the injected DOM/scripts on unmount would leave
    // the legacy window listeners behind anyway.
  }, []);

  return (
    <>
      <ServiceWorkerRegister />
      <div ref={hostRef} id="storehub-legacy-host">
        <div
          style={{
            minHeight: "100dvh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            background: "#f7f3ee",
            color: "#17120e",
            fontFamily: "Inter, system-ui, sans-serif",
            padding: 24,
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 800, color: "#E86A17" }}>
            StoreHub
          </div>
          <div style={{ fontSize: 14, color: "#6f645a" }}>
            Loading your shops…
          </div>
        </div>
      </div>
      <noscript>
        <p style={{ padding: 24, textAlign: "center" }}>
          StoreHub needs JavaScript to run — please enable it and reload.
        </p>
      </noscript>
    </>
  );
}
