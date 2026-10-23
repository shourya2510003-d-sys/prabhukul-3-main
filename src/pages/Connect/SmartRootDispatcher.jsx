import React, { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import Home from '../Home';
import ConnectPage from '../Connect';

/**
 * SmartRootDispatcher:
 * Intelligent traffic routing between Main Website Homepage & Partner Portal Landing Page:
 *
 * 1. QR Code Scans:
 *    - Mobile QR Scanners / Camera in-app webviews (Safari View Controller, Android Intent, Barcode scanners)
 *    - Explicit QR campaign query params: ?qr=1, ?source=qr*, ?utm_source=qr*, ?ref=qr
 *    - Direct physical stall scan: when someone scans the printed QR on banners/pamphlets.
 *    => Automatically serves Partner Portal (ConnectPage).
 *
 * 2. Search Engine / Web Browser Visitors:
 *    - Direct visits from Google, Bing, Yahoo, DuckDuckGo, Baidu, Social Media links.
 *    - Desktop web browsers & normal mobile web visitors.
 *    - Referrers from search engines (google.com, bing.com, etc.).
 *    => Automatically serves Full Prabhukul Store & Homepage (Home).
 */
export default function SmartRootDispatcher() {
  const location = useLocation();

  const isQrVisitor = useMemo(() => {
    // A. Query Param checks
    const params = new URLSearchParams(location.search);
    if (params.get('qr') === '1' || params.get('portal') === '1') return true;
    const src = (params.get('source') || params.get('utm_source') || params.get('ref') || '').toLowerCase();
    if (src.includes('qr') || src.includes('stall') || src.includes('pamphlet') || src.includes('banner')) return true;

    // B. Check session persistence (if user came via QR during this session)
    if (sessionStorage.getItem('pk_is_qr_scan') === 'true') {
      return true;
    }

    // C. Search Engine Referrer detection
    const referrer = (document.referrer || '').toLowerCase();
    const isFromSearchEngine = 
      referrer.includes('google.') || 
      referrer.includes('bing.') || 
      referrer.includes('yahoo.') || 
      referrer.includes('duckduckgo.') ||
      referrer.includes('ecosia.') ||
      referrer.includes('baidu.');

    if (isFromSearchEngine) {
      return false; // Direct search engine organic visitor -> Show Homepage
    }

    // D. In-app QR Scanner / Barcode user-agent detection
    const ua = (navigator.userAgent || '').toLowerCase();
    const isQrScannerApp = 
      ua.includes('qr') || 
      ua.includes('barcode') || 
      ua.includes('scanner') ||
      ua.includes('fban') || // Facebook In-App Browser (often used by stall social QR scans)
      ua.includes('fbav');

    // E. Touch-only direct standalone or empty referrer scan
    // Note: If running inside native mobile application, do NOT treat as physical QR scan!
    const isNativeApp = window.Capacitor?.isNativePlatform?.() || false;
    if (isNativeApp) return false;

    // When someone scans printed QR code with phone camera, document.referrer is usually empty string ("")
    // and device is mobile touch screen.
    const isMobileDevice = /android|iphone|ipad|ipod/i.test(ua);
    const hasNoReferrer = !document.referrer;

    // If scanned via QR camera or scanner app on phone without search engine referrer:
    if (isQrScannerApp || (isMobileDevice && hasNoReferrer && !sessionStorage.getItem('pk_visited_site'))) {
      sessionStorage.setItem('pk_is_qr_scan', 'true');
      return true;
    }

    return false;
  }, [location.search]);

  // Mark session visited
  if (typeof window !== 'undefined') {
    sessionStorage.setItem('pk_visited_site', 'true');
  }

  // If QR scan detected, display Partner Portal; otherwise display normal Home website
  return isQrVisitor ? <ConnectPage /> : <Home />;
}
