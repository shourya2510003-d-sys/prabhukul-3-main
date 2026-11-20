import React from 'react';

// Crisp, lightweight, pixel-perfect official brand SVG logos

export function GPayIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
    </svg>
  );
}

export function PhonePeIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="5" fill="#5F259F"/>
      <path d="M15.5 10.5C15.5 8.57 13.93 7 12 7H7v11h2.5v-3.5H12c1.93 0 3.5-1.57 3.5-3.5zm-2.5 0c0 .55-.45 1-1 1H9.5V9.5H12c.55 0 1 .45 1 1z" fill="#FFFFFF"/>
      <path d="M12.5 13L16 18h-2.8l-2.6-3.8h.4c.5 0 1.1-.5 1.5-1.2z" fill="#FFFFFF"/>
    </svg>
  );
}

export function PaytmIcon({ className = "w-7 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 48 24" fill="none">
      <rect width="48" height="24" rx="4" fill="#002970"/>
      <text x="24" y="16" fill="#00BAF2" fontSize="11" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle">Paytm</text>
    </svg>
  );
}

export function UpiGenericIcon({ className = "w-6 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 36 20" fill="none">
      <rect width="36" height="20" rx="3" fill="#FAF6F0" stroke="#007600" strokeWidth="1"/>
      <text x="18" y="14" fill="#007600" fontSize="10" fontWeight="extrabold" fontFamily="sans-serif" textAnchor="middle">UPI</text>
    </svg>
  );
}

export function VisaIcon({ className = "w-7 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 36 16" fill="none">
      <rect width="36" height="16" rx="2" fill="#1A1F71"/>
      <text x="18" y="12" fill="#F7B600" fontSize="10" fontStyle="italic" fontWeight="900" fontFamily="sans-serif" textAnchor="middle">VISA</text>
    </svg>
  );
}

export function MastercardIcon({ className = "w-6 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 28 16" fill="none">
      <rect width="28" height="16" rx="2" fill="#222222"/>
      <circle cx="11" cy="8" r="5" fill="#EB001B"/>
      <circle cx="17" cy="8" r="5" fill="#F79E1B" fillOpacity="0.85"/>
    </svg>
  );
}

export function RuPayIcon({ className = "w-7 h-4" }) {
  return (
    <svg className={className} viewBox="0 0 36 16" fill="none">
      <rect width="36" height="16" rx="2" fill="#FFFFFF" stroke="#D5D9D9"/>
      <text x="18" y="12" fill="#0C519C" fontSize="9" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle">RuPay</text>
    </svg>
  );
}

export function HdfcIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none">
      <rect width="20" height="20" rx="3" fill="#004C8F"/>
      <rect x="7" y="3" width="6" height="14" fill="#ED232A"/>
      <rect x="3" y="7" width="14" height="6" fill="#ED232A"/>
      <rect x="7" y="7" width="6" height="6" fill="#004C8F"/>
    </svg>
  );
}

export function SbiIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="10" r="10" fill="#280071"/>
      <circle cx="10" cy="8" r="4.5" fill="#00A5EC"/>
      <rect x="8.8" y="8" width="2.4" height="8" fill="#280071"/>
    </svg>
  );
}

export function IciciIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none">
      <rect width="20" height="20" rx="3" fill="#B02A30"/>
      <text x="10" y="14" fill="#FFFFFF" fontSize="8" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle">i</text>
    </svg>
  );
}

export function AxisIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none">
      <rect width="20" height="20" rx="3" fill="#97144D"/>
      <path d="M10 4L16 16H12L10 11L8 16H4L10 4Z" fill="#FFFFFF"/>
    </svg>
  );
}

export function AmazonPayIcon({ className = "w-6 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 28 20" fill="none">
      <rect width="28" height="20" rx="3" fill="#232F3E"/>
      <text x="14" y="13" fill="#FF9900" fontSize="8" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle">pay</text>
    </svg>
  );
}

export function MobikwikIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none">
      <rect width="20" height="20" rx="3" fill="#00A0E3"/>
      <text x="10" y="14" fill="#FFFFFF" fontSize="9" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle">M</text>
    </svg>
  );
}
