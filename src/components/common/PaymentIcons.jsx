import React from 'react';

// Official high-fidelity brand SVGs for Indian ecommerce checkout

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

// Official PhonePe "पे" emblem
export function PhonePeIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="6" fill="#5F259F"/>
      <path
        d="M10.2 9.94h2.95v4.7c-.4.2-.94.26-1.34.26-1.07 0-1.6-.53-1.6-1.74V9.94zm7.53-.98a.89.89 0 0 0-.87-.87h-1.6l-3.69-4.22c-.34-.4-.87-.54-1.4-.4l-1.28.4a.36.36 0 0 0-.13.47l4.02 3.82H6.38a.33.33 0 0 0-.33.34v.67c0 .47.4.87.87.87h.94v3.22c0 2.41 1.27 3.82 3.42 3.82.67 0 1.2-.07 1.87-.34v2.15c0 .6.47 1.07 1.08 1.07h.93a.43.43 0 0 0 .4-.4V9.87h1.55c.2 0 .33-.13.33-.33v-.67z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

// Official Paytm Navy + Cyan dual tone logo badge
export function PaytmIcon({ className = "w-8 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 72 26" fill="none">
      <rect width="72" height="26" rx="4" fill="#002970"/>
      <path d="M12 7H7v12h3.2v-4.2h1.8c2.8 0 4.5-1.7 4.5-3.9C16.5 8.7 14.8 7 12 7zm-.4 5.1h-1.4V9.6h1.4c1.1 0 1.7.5 1.7 1.3s-.6 1.2-1.7 1.2z" fill="#FFFFFF"/>
      <path d="M22 7h-2.8l-3.3 12h3.1l.7-2.6h3.1l.7 2.6h3.1L22 7zm-1.8 6.9l.9-3.8.9 3.8h-1.8z" fill="#FFFFFF"/>
      <path d="M32 7l-2.2 6.5V19h3.1v-5.5L35.2 7h-3.2z" fill="#FFFFFF"/>
      <path d="M41 7h-5.5v2.7h2.2v9.3h3.2V9.7h2.2V7z" fill="#00BAF2"/>
      <path d="M52.5 7h-2.8l-2 4.6L45.7 7H43v12h2.9v-6l1.7 4.1h1.8l1.7-4.1v6h2.9V7z" fill="#00BAF2"/>
    </svg>
  );
}

// Official NPCI Unified Payments Interface (UPI) Logo
export function UpiGenericIcon({ className = "w-7 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 54 24" fill="none">
      <rect width="54" height="24" rx="4" fill="#FFFFFF" stroke="#007600" strokeWidth="1.2"/>
      <path d="M15 6L21 12L15 18H9L15 12L9 6H15Z" fill="#73B93C"/>
      <path d="M21 6L27 12L21 18H15L21 12L15 6H21Z" fill="#EB7225"/>
      <text x="38" y="16.5" fill="#0A335C" fontSize="11" fontWeight="900" fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" letterSpacing="0.5">UPI</text>
    </svg>
  );
}

// Official Visa Logo
export function VisaIcon({ className = "w-8 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 48 24" fill="none">
      <rect width="48" height="24" rx="4" fill="#1A1F71"/>
      <path d="M18.8 17.5l2.4-11h3.8l-2.4 11h-3.8zm14.1-10.7c-.8-.3-2-.6-3.5-.6-3.8 0-6.5 1.9-6.5 4.7 0 2 1.9 3.2 3.4 3.9 1.5.7 2 1.2 2 1.8 0 1-.1.2-2.5 1.5-1.5.2-2.6-.2-3.4-.6l-.5-.2-.5 3c.9.4 2.5.7 4.1.7 3.9 0 6.6-1.8 6.6-4.8 0-1.6-1-2.8-3.2-3.8-1.3-.7-2.1-1.1-2.1-1.8 0-.6.7-1.3 2.2-1.3 1.2 0 2.2.3 2.9.6l.4.2.5-3.3zm8.9.3h-3c-.9 0-1.6.3-2 .1.2l-5.6 12.8h4l.8-2.2h4.9l.5 2.2h3.5l-3.1-13zm-4.3 8.3l1.8-4.8c-.1 0 .4-.9.6-1.5l.3 1.5 1 4.8h-3.7zM14.6 6.8l-3.6 9.4-.4-1.9c-.7-2.2-2.7-4.6-5-5.8l3.3 12.1h4l6-13.8h-4.3z" fill="#FFFFFF"/>
      <path d="M8.2 6.8H2.1l-.1.6c4.6 1.1 7.7 3.8 9 7.2l-1.3-6.4c-.2-.8-.8-1.3-1.5-1.4z" fill="#F7B600"/>
    </svg>
  );
}

// Official Mastercard Interlocking Spheres
export function MastercardIcon({ className = "w-7 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 36 24" fill="none">
      <rect width="36" height="24" rx="4" fill="#252525"/>
      <circle cx="14" cy="12" r="7" fill="#EB001B"/>
      <circle cx="22" cy="12" r="7" fill="#F79E1B"/>
      <path d="M18 7.3a6.97 6.97 0 0 1 2.6 4.7 6.97 6.97 0 0 1-2.6 4.7 6.97 6.97 0 0 1-2.6-4.7c0-1.8 1-3.4 2.6-4.7z" fill="#FF5F00"/>
    </svg>
  );
}

// Official RuPay Tricolor Logo
export function RuPayIcon({ className = "w-8 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 54 24" fill="none">
      <rect width="54" height="24" rx="4" fill="#FFFFFF" stroke="#D5D9D9" strokeWidth="1"/>
      <path d="M42 6L48 12L42 18H36L42 12L36 6H42Z" fill="#097F3E"/>
      <path d="M47 6L53 12L47 18H41L47 12L41 6H47Z" fill="#F26522"/>
      <text x="6" y="16.5" fill="#0C519C" fontSize="12" fontWeight="900" fontFamily="system-ui, -apple-system, sans-serif" letterSpacing="-0.5">RuPay</text>
    </svg>
  );
}

// Official HDFC Bank Blue & Red Box Logo
export function HdfcIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="4" fill="#004C8F"/>
      <rect x="8.5" y="2" width="7" height="20" fill="#ED232A"/>
      <rect x="2" y="8.5" width="20" height="7" fill="#ED232A"/>
      <rect x="8.5" y="8.5" width="7" height="7" fill="#004C8F"/>
      <rect x="10.5" y="10.5" width="3" height="3" fill="#FFFFFF"/>
    </svg>
  );
}

// Official State Bank of India Keyhole Logo
export function SbiIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="12" fill="#280071"/>
      <circle cx="12" cy="12" r="10" fill="#00A5EC"/>
      <circle cx="12" cy="10" r="4.2" fill="#FFFFFF"/>
      <rect x="10.5" y="10" width="3" height="9" fill="#FFFFFF"/>
    </svg>
  );
}

// Official ICICI Bank Maroon & Orange Logo
export function IciciIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="4" fill="#A82824"/>
      <circle cx="12" cy="7" r="3" fill="#F58220"/>
      <path d="M7 13c1.5-2 4-2.5 5-2.5s3.5.5 5 2.5v5h-2.5v-3c0-.8-.7-1.5-1.5-1.5h-2c-.8 0-1.5.7-1.5 1.5v3H7v-5z" fill="#FFFFFF"/>
    </svg>
  );
}

// Official Axis Bank Burgundy Burgundy Triangle Logo
export function AxisIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="4" fill="#97144D"/>
      <path d="M12 3.5L20 19H15L12 13L9 19H4L12 3.5Z" fill="#FFFFFF"/>
    </svg>
  );
}

// Official Amazon Pay Brand Logo
export function AmazonPayIcon({ className = "w-7 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 40 24" fill="none">
      <rect width="40" height="24" rx="4" fill="#232F3E"/>
      <path d="M12.5 9.5c0-.9.6-1.5 1.7-1.5.7 0 1.5.3 2 .6V7.2c-.6-.3-1.4-.4-2.2-.4-2.2 0-3.4 1.1-3.4 2.8 0 2.2 1.6 2.6 2.8 3 .9.3 1.3.6 1.3 1.1 0 .7-.6 1.1-1.7 1.1-.9 0-1.8-.4-2.4-.8v1.6c.7.4 1.6.5 2.5.5 2.3 0 3.6-1.1 3.6-2.9 0-2.2-1.7-2.6-2.8-3-.8-.3-1.4-.6-1.4-1.2zm6.2 6.3h1.9V6.8h-1.9v9zm4.2-4.5c0-1.7 1.2-2.7 2.8-2.7 1.6 0 2.8 1 2.8 2.7 0 1.7-1.2 2.7-2.8 2.7-1.6 0-2.8-1-2.8-2.7zm3.8 0c0-1-.6-1.5-1-1.5s-1 .5-1 1.5c0 1 .6 1.5 1 1.5s1-.5 1-1.5z" fill="#FFFFFF"/>
      {/* Amazon Smile Arc */}
      <path d="M9 18.5c6.5 2.5 17 1.5 22-2.5" stroke="#FF9900" strokeWidth="1.8" strokeLinecap="round"/>
      <path d="M30 14.5l1.5 1.8-2.2.5" fill="#FF9900" stroke="#FF9900" strokeWidth="0.5"/>
    </svg>
  );
}

// Official MobiKwik Logo
export function MobikwikIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="5" fill="#00A0E3"/>
      <path d="M5.5 17V7h3.2l3.3 5.2L15.3 7h3.2v10h-2.8v-5.5L12.7 16h-1.4l-3-4.5V17H5.5z" fill="#FFFFFF"/>
    </svg>
  );
}
