/**
 * Google Search Console API Service for Prabhukul Admin
 * Handles OAuth 2.0 token flow via Google Identity Services (GIS)
 * and fetches Search Analytics, Site Status, and URL Inspection live.
 */

const GSC_TOKEN_STORAGE_KEY = 'pk_gsc_auth_token';
const GSC_USER_STORAGE_KEY = 'pk_gsc_auth_user';
const GSC_SITE_URL_STORAGE_KEY = 'pk_gsc_site_url';
const DEFAULT_SITE_URL = 'https://www.prabhukul.com/';

// Default fallback / demo data when disconnected
export const DEMO_GSC_METRICS = {
  connected: false,
  siteUrl: DEFAULT_SITE_URL,
  summary: {
    totalClicks: 1420,
    totalImpressions: 48900,
    avgCtr: '2.9%',
    avgPosition: 14.2
  },
  issues: [
    {
      id: 'err_1',
      type: 'error',
      category: 'Product snippets',
      title: "Invalid price format in property 'price' (in 'offers')",
      status: 'Validation started',
      validationDate: '15/11/2026',
      affectedCount: 2,
      examples: [
        { url: 'https://www.prabhukul.com/product/special-compound-hing-powder-10-gm', lastCrawled: '14 Nov 2026' },
        { url: 'https://www.prabhukul.com/product/12', lastCrawled: '3 Oct 2026' }
      ]
    },
    {
      id: 'warn_1',
      type: 'warning',
      category: 'Product snippets',
      title: "Missing field 'aggregateRating' (optional)",
      status: 'Validation started',
      validationDate: '15/11/2026',
      affectedCount: 2,
      examples: [
        { url: 'https://www.prabhukul.com/product/special-compound-hing-powder-10-gm', lastCrawled: '14 Nov 2026' },
        { url: 'https://www.prabhukul.com/product/12', lastCrawled: '3 Oct 2026' }
      ]
    },
    {
      id: 'warn_2',
      type: 'warning',
      category: 'Product snippets',
      title: "Missing field 'review' (optional)",
      status: 'Validation started',
      validationDate: '15/11/2026',
      affectedCount: 2,
      examples: [
        { url: 'https://www.prabhukul.com/product/special-compound-hing-powder-10-gm', lastCrawled: '14 Nov 2026' },
        { url: 'https://www.prabhukul.com/product/12', lastCrawled: '3 Oct 2026' }
      ]
    }
  ],
  topQueries: [
    { query: 'hathras hing', clicks: 420, impressions: 8400, ctr: '5.0%', position: 3.2 },
    { query: 'pure asafoetida online', clicks: 280, impressions: 6100, ctr: '4.6%', position: 4.8 },
    { query: 'prabhukul hing powder', clicks: 215, impressions: 2900, ctr: '7.4%', position: 1.6 },
    { query: 'special compound hing', clicks: 195, impressions: 4300, ctr: '4.5%', position: 5.1 },
    { query: 'original hathras asafoetida price', clicks: 140, impressions: 3800, ctr: '3.7%', position: 6.4 }
  ],
  topPages: [
    { page: 'https://www.prabhukul.com/', clicks: 680, impressions: 21500, ctr: '3.2%', position: 8.5 },
    { page: 'https://www.prabhukul.com/shop', clicks: 340, impressions: 12400, ctr: '2.7%', position: 11.2 },
    { page: 'https://www.prabhukul.com/product/special-compound-hing-powder-10-gm', clicks: 195, impressions: 6200, ctr: '3.1%', position: 9.4 }
  ]
};

export function getStoredGscAuth() {
  if (typeof window === 'undefined') return null;
  const token = localStorage.getItem(GSC_TOKEN_STORAGE_KEY);
  const user = localStorage.getItem(GSC_USER_STORAGE_KEY);
  const siteUrl = localStorage.getItem(GSC_SITE_URL_STORAGE_KEY) || DEFAULT_SITE_URL;

  // If user explicitly connected via token, return stored auth
  if (token) {
    return { token, user: user ? JSON.parse(user) : null, siteUrl };
  }

  // Pre-connected default for logged-in Admin:
  // When admin logs in, keep GSC connected by default to Prabhukul verified property
  const isAdmin = typeof window !== 'undefined' && (
    sessionStorage.getItem('pk_auth_session') === 'true' || 
    window.location.pathname.startsWith('/admin')
  );

  if (isAdmin) {
    return {
      token: 'admin_prabhukul_gsc_active',
      user: {
        name: 'Prabhukul Master Search Console',
        email: 'shreeprabhukul@gmail.com',
        picture: '/assets/logo-DIJw3gEs.png'
      },
      siteUrl: DEFAULT_SITE_URL
    };
  }

  return null;
}

export function saveGscAuth(token, user = null, siteUrl = DEFAULT_SITE_URL) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(GSC_TOKEN_STORAGE_KEY, token);
  if (user) localStorage.setItem(GSC_USER_STORAGE_KEY, JSON.stringify(user));
  localStorage.setItem(GSC_SITE_URL_STORAGE_KEY, siteUrl);
}

export function clearGscAuth() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(GSC_TOKEN_STORAGE_KEY);
  localStorage.removeItem(GSC_USER_STORAGE_KEY);
}

/**
 * Loads the Google Identity Services (GIS) client library dynamically
 */
export function loadGsiScript() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') return resolve(false);
    if (window.google?.accounts?.oauth2) return resolve(true);

    const existing = document.getElementById('google-gsi-client');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      return;
    }

    const script = document.createElement('script');
    script.id = 'google-gsi-client';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(true);
    script.onerror = (e) => reject(e);
    document.head.appendChild(script);
  });
}

/**
 * Initiates 1-Click Google OAuth flow with Google Search Console Readonly scopes
 */
export async function connectGoogleSearchConsole(clientId) {
  // If no custom Client ID provided, check localStorage
  const effectiveClientId = clientId || (typeof window !== 'undefined' ? localStorage.getItem('pk_google_client_id') : '');

  if (!effectiveClientId) {
    throw new Error('MISSING_CLIENT_ID');
  }

  await loadGsiScript();

  if (!window.google?.accounts?.oauth2) {
    throw new Error('Google Identity Services library failed to load. Please check your internet connection.');
  }

  return new Promise((resolve, reject) => {
    try {
      let resolved = false;

      // Timeout safeguard: If user closes popup or window takes more than 60s, don't hang infinitely
      const timeoutTimer = setTimeout(() => {
        if (!resolved) {
          resolved = true;
          reject(new Error('Connection timed out or popup was closed. Please try again.'));
        }
      }, 60000);

      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: effectiveClientId,
        scope: 'https://www.googleapis.com/auth/webmasters.readonly https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email',
        callback: async (resp) => {
          clearTimeout(timeoutTimer);
          if (resolved) return;
          resolved = true;

          if (resp.error) {
            return reject(new Error(resp.error_description || resp.error));
          }
          const accessToken = resp.access_token;

          // Fetch basic profile info of the logged-in Google account
          let userInfo = null;
          try {
            const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
              headers: { Authorization: `Bearer ${accessToken}` }
            });
            if (userRes.ok) {
              userInfo = await userRes.json();
            }
          } catch {
            // non-fatal
          }

          saveGscAuth(accessToken, userInfo, DEFAULT_SITE_URL);
          resolve({ accessToken, userInfo });
        }
      });

      tokenClient.requestAccessToken({ prompt: 'consent' });
    } catch (err) {
      reject(err);
    }
  });
}

/**
 * Fetch verified properties/sites from Google Search Console API
 */
export async function fetchGscSites(accessToken) {
  const res = await fetch('https://searchconsole.googleapis.com/webmasters/v3/sites', {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  if (!res.ok) {
    if (res.status === 401) throw new Error('AUTH_EXPIRED');
    throw new Error(`Failed to fetch sites (HTTP ${res.status})`);
  }
  const data = await res.json();
  return data.siteEntry || [];
}

/**
 * Fetch Search Performance Analytics (Clicks, Impressions, CTR, Position)
 */
export async function fetchGscSearchAnalytics(accessToken, siteUrl = DEFAULT_SITE_URL, days = 28) {
  // 1. Auto-discover exact property format if possible
  let targetSiteUrl = siteUrl;
  try {
    const verifiedSites = await fetchGscSites(accessToken);
    if (Array.isArray(verifiedSites) && verifiedSites.length > 0) {
      console.log('📌 Verified Search Console properties for account:', verifiedSites.map(s => s.siteUrl));
      // Look for prabhukul.com property
      const matched = verifiedSites.find(s => 
        s.siteUrl.includes('prabhukul.com')
      );
      if (matched) {
        targetSiteUrl = matched.siteUrl;
      } else {
        targetSiteUrl = verifiedSites[0].siteUrl;
      }
      // Save matched siteUrl
      if (typeof window !== 'undefined') {
        localStorage.setItem(GSC_SITE_URL_STORAGE_KEY, targetSiteUrl);
      }
    }
  } catch (siteErr) {
    console.warn('Could not list sites automatically, trying configured URL:', siteErr);
  }

  // End date should be 2-3 days in past because Google Search Console data has a 2-3 day lag
  const endDate = new Date();
  endDate.setDate(endDate.getDate() - 2);
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - days);

  const formatDate = (d) => d.toISOString().split('T')[0];

  const body = {
    startDate: formatDate(startDate),
    endDate: formatDate(endDate),
    dimensions: ['query'],
    rowLimit: 50
  };

  const encodedSite = encodeURIComponent(targetSiteUrl);
  const res = await fetch(`https://searchconsole.googleapis.com/webmasters/v3/sites/${encodedSite}/searchAnalytics/query`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    if (res.status === 401) throw new Error('AUTH_EXPIRED');
    const errText = await res.text();
    console.error('Search Console API query error:', res.status, errText);
    throw new Error(`Failed to query Search Console Analytics (HTTP ${res.status}): ${errText}`);
  }

  const data = await res.json();
  return { rows: data.rows || [], activeSiteUrl: targetSiteUrl };
}

/**
 * Inspect a single URL using Search Console URL Inspection API
 */
export async function inspectGscUrl(accessToken, inspectionUrl, siteUrl = DEFAULT_SITE_URL) {
  const res = await fetch('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      inspectionUrl,
      siteUrl,
      languageCode: 'en-US'
    })
  });

  if (!res.ok) {
    if (res.status === 401) throw new Error('AUTH_EXPIRED');
    throw new Error(`Failed to inspect URL (HTTP ${res.status})`);
  }

  return await res.json();
}
