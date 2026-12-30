import React, { lazy, Suspense } from 'react';
import { createBrowserRouter, useRouteError } from 'react-router-dom';
import RootLayout from '../layouts/RootLayout';
import Home from '../pages/Home';
import Product from '../pages/Product';
import SmartRootDispatcher from '../pages/Connect/SmartRootDispatcher.jsx';

// Fallback Error Boundary Component for Real Errors Only
const RouteErrorBoundary = () => {
  const error = useRouteError();
  console.error("Route error boundary caught error:", error);

  // If it's a dynamic chunk error from a newly published deploy, reload once
  const msg = error?.message || error?.toString() || '';
  const isChunkError =
    msg.includes('dynamically imported module') ||
    msg.includes('Loading chunk') ||
    msg.includes('Failed to fetch') ||
    msg.includes('script failed');

  if (isChunkError) {
    const reloadKey = 'pk_err_reload_' + window.location.pathname;
    const reloaded = sessionStorage.getItem(reloadKey);
    if (!reloaded) {
      sessionStorage.setItem(reloadKey, 'true');
      window.location.reload();
      return null;
    }
  }

  const handleReload = () => {
    sessionStorage.clear();
    window.location.href = window.location.pathname;
  };

  return (
    <div className="min-h-[70vh] w-full flex flex-col items-center justify-center p-6 text-center bg-[#FAF6F0]">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-amber-900/10 shadow-xl">
        <div className="w-16 h-16 rounded-full bg-amber-500/10 text-[#8D1B1C] flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </div>
        <h2 className="text-2xl font-serif font-bold text-[#2D0B0C] mb-2">Something went wrong</h2>
        <p className="text-stone-600 text-sm mb-6 leading-relaxed">
          {error?.statusText || error?.message || "We could not load this section. Please reload to try again."}
        </p>
        <button
          onClick={handleReload}
          className="w-full py-3.5 px-6 rounded-xl font-bold bg-gradient-to-r from-[#8D1B1C] to-[#5c1112] text-white shadow-lg hover:shadow-xl hover:brightness-105 transition-all cursor-pointer"
        >
          Reload Page
        </button>
      </div>
    </div>
  );
};

// Resilient lazy import that automatically refreshes stale chunks on deployment
const lazyWithRetry = (importFn) =>
  lazy(async () => {
    try {
      return await importFn();
    } catch (err) {
      const msg = err?.message || '';
      const isChunkError =
        msg.includes('Failed to fetch dynamically imported module') ||
        msg.includes('Importing a module script failed') ||
        msg.includes('error loading dynamically imported module') ||
        err?.name === 'ChunkLoadError';

      if (isChunkError) {
        // Automatically perform clean reload without getting stuck
        const reloadCount = parseInt(sessionStorage.getItem('pk_chunk_reload_count') || '0', 10);
        if (reloadCount < 2) {
          sessionStorage.setItem('pk_chunk_reload_count', (reloadCount + 1).toString());
          window.location.reload();
          return new Promise(() => {}); // hold suspense while reloading
        }
      }
      throw err;
    }
  });

// Loading fallback for silky-smooth route transitions
const PageLoader = () => (
  <div className="min-h-[50vh] w-full flex items-center justify-center bg-[#FAF6F0]">
    <div className="w-8 h-8 border-3 border-[#8D1B1C]/20 border-t-[#8D1B1C] rounded-full animate-spin" />
  </div>
);

const withSuspense = (Component) => (props) => (
  <Suspense fallback={<PageLoader />}>
    <Component {...props} />
  </Suspense>
);

// High-Priority Public Pages
const ConnectPage = withSuspense(lazyWithRetry(() => import('../pages/Connect')));
const Shop = withSuspense(lazyWithRetry(() => import('../pages/Shop')));
const About = withSuspense(lazyWithRetry(() => import('../pages/About')));
const OurStory = withSuspense(lazyWithRetry(() => import('../pages/OurStory')));
const IngredientsQuality = withSuspense(lazyWithRetry(() => import('../pages/IngredientsQuality')));
const BestSellersPage = withSuspense(lazyWithRetry(() => import('../pages/BestSellers')));
const CombosPage = withSuspense(lazyWithRetry(() => import('../pages/Combos')));
const WhyChooseUs = withSuspense(lazyWithRetry(() => import('../pages/WhyChooseUs')));
const Recipes = withSuspense(lazyWithRetry(() => import('../pages/Recipes')));
// Product is eagerly imported above to prevent chunk load errors on direct product links
const Contact = withSuspense(lazyWithRetry(() => import('../pages/Contact')));
const BulkEnquiry = withSuspense(lazyWithRetry(() => import('../pages/BulkEnquiry')));
const Blog = withSuspense(lazyWithRetry(() => import('../pages/Blog')));
const BlogArticle = withSuspense(lazyWithRetry(() => import('../pages/Blog/BlogArticle')));
const FAQ = withSuspense(lazyWithRetry(() => import('../pages/FAQ')));
const Privacy = withSuspense(lazyWithRetry(() => import('../pages/Privacy')));
const Terms = withSuspense(lazyWithRetry(() => import('../pages/Privacy/Terms')));
const NotFound = withSuspense(lazyWithRetry(() => import('../pages/NotFound')));
const ShippingPolicy = withSuspense(lazyWithRetry(() => import('../pages/Policies/ShippingPolicy')));
const TermsOfService = withSuspense(lazyWithRetry(() => import('../pages/Policies/TermsOfService')));
const ReturnRefundPolicy = withSuspense(lazyWithRetry(() => import('../pages/Policies/ReturnRefundPolicy')));
const Checkout = withSuspense(lazyWithRetry(() => import('../pages/Checkout/index.jsx')));
const CustomerAuthPage = withSuspense(lazyWithRetry(() => import('../pages/Customer/Auth/index.jsx')));
const CustomerProfile = withSuspense(lazyWithRetry(() => import('../pages/Customer/Profile/index.jsx')));

// Admin Portal Pages (Completely isolated into separate deferred bundle)
const AdminLayout = withSuspense(lazyWithRetry(() => import('../layouts/AdminLayout')));
import AdminLogin from '../pages/Admin/Login';
const AdminDashboard = withSuspense(lazyWithRetry(() => import('../pages/Admin/Dashboard')));
const AdminHomepage = withSuspense(lazyWithRetry(() => import('../pages/Admin/Homepage')));
const AdminProducts = withSuspense(lazyWithRetry(() => import('../pages/Admin/Products')));
const AdminOffers = withSuspense(lazyWithRetry(() => import('../pages/Admin/Offers')));
const AdminGrowth = withSuspense(lazyWithRetry(() => import('../pages/Admin/Growth')));
const AdminCategories = withSuspense(lazyWithRetry(() => import('../pages/Admin/Categories')));
const AdminBanners = withSuspense(lazyWithRetry(() => import('../pages/Admin/Banners')));
const AdminBlogs = withSuspense(lazyWithRetry(() => import('../pages/Admin/Blogs')));
const AdminTestimonials = withSuspense(lazyWithRetry(() => import('../pages/Admin/Testimonials')));
const AdminFAQs = withSuspense(lazyWithRetry(() => import('../pages/Admin/FAQs')));
const AdminMedia = withSuspense(lazyWithRetry(() => import('../pages/Admin/Media')));
const AdminContact = withSuspense(lazyWithRetry(() => import('../pages/Admin/Contact')));
const AdminFooter = withSuspense(lazyWithRetry(() => import('../pages/Admin/Footer')));
const AdminSettings = withSuspense(lazyWithRetry(() => import('../pages/Admin/Settings')));
const AdminCalendar = withSuspense(lazyWithRetry(() => import('../pages/Admin/Calendar/index.jsx')));
const AdminContent = withSuspense(lazyWithRetry(() => import('../pages/Admin/Content/index.jsx')));
const AdminCampaigns = withSuspense(lazyWithRetry(() => import('../pages/Admin/Campaigns/index.jsx')));
const AdminAnalytics = withSuspense(lazyWithRetry(() => import('../pages/Admin/Analytics/index.jsx')));
const AdminInbox = withSuspense(lazyWithRetry(() => import('../pages/Admin/Inbox/index.jsx')));
const AdminAIAssistant = withSuspense(lazyWithRetry(() => import('../pages/Admin/AIAssistant/index.jsx')));
const AdminReports = withSuspense(lazyWithRetry(() => import('../pages/Admin/Reports/index.jsx')));
const AdminSearchConsole = withSuspense(lazyWithRetry(() => import('../pages/Admin/SearchConsole.jsx')));
const AdminSeoStudio = withSuspense(lazyWithRetry(() => import('../pages/Admin/SeoStudio/index.jsx')));
const AdminOrders = withSuspense(lazyWithRetry(() => import('../pages/Admin/Orders/index.jsx')));
const AdminLeads = withSuspense(lazyWithRetry(() => import('../pages/Admin/Leads/index.jsx')));
const AdminCustomers = withSuspense(lazyWithRetry(() => import('../pages/Admin/Customers/index.jsx')));

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        index: true,
        element: <SmartRootDispatcher />,
      },
      {
        path: 'connect',
        element: <ConnectPage />,
      },
      {
        path: 'home',
        element: <Home />,
      },
      {
        path: 'about',
        element: <About />,
      },
      {
        path: 'about-us',
        element: <About />,
      },
      {
        path: 'our-story',
        element: <OurStory />,
      },
      {
        path: 'shop',
        element: <Shop />,
      },
      {
        path: 'ingredients-quality',
        element: <IngredientsQuality />,
      },
      {
        path: 'best-sellers',
        element: <BestSellersPage />,
      },
      {
        path: 'combos',
        element: <CombosPage />,
      },
      {
        path: 'why-choose-us',
        element: <WhyChooseUs />,
      },
      {
        path: 'recipes',
        element: <Recipes />,
      },
      {
        path: 'product/:id',
        element: <Product />,
      },
      {
        path: 'product/:id/*',
        element: <Product />,
      },
      {
        path: 'contact',
        element: <Contact />,
      },
      {
        path: 'bulk-enquiry',
        element: <BulkEnquiry />,
      },
      {
        path: 'blog',
        element: <Blog />,
      },
      {
        path: 'blog/:slug',
        element: <BlogArticle />,
      },
      {
        path: 'what-is-hing-asafoetida',
        element: <BlogArticle slug="what-is-hing-asafoetida" />,
      },
      {
        path: 'types-of-hing-available-in-india',
        element: <BlogArticle slug="types-of-hing-available-in-india" />,
      },
      {
        path: 'how-is-hing-manufactured',
        element: <BlogArticle slug="how-is-hing-manufactured" />,
      },
      {
        path: 'pure-hing-vs-adulterated-hing',
        element: <BlogArticle slug="pure-hing-vs-adulterated-hing" />,
      },
      {
        path: 'why-is-hing-used-in-indian-cooking',
        element: <BlogArticle slug="why-is-hing-used-in-indian-cooking" />,
      },
      {
        path: 'faq',
        element: <FAQ />,
      },
      {
        path: 'privacy',
        element: <Privacy />,
      },
      {
        path: 'terms',
        element: <Terms />,
      },
      {
        path: 'shipping-policy',
        element: <ShippingPolicy />,
      },
      {
        path: 'terms-of-service',
        element: <TermsOfService />,
      },
      {
        path: 'return-and-refund-policy',
        element: <ReturnRefundPolicy />,
      },
      {
        path: 'checkout',
        element: <Checkout />,
      },
      {
        path: 'customer/login',
        element: <CustomerAuthPage />,
      },
      {
        path: 'customer/signup',
        element: <CustomerAuthPage />,
      },
      {
        path: 'customer/profile',
        element: <CustomerProfile />,
      },
      {
        path: '*',
        element: <NotFound />,
      },
    ],
  },
  {
    path: '/admin/login',
    element: <AdminLogin />,
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        path: '',
        element: <AdminDashboard />,
      },
      {
        path: 'dashboard',
        element: <AdminDashboard />,
      },
      {
        path: 'leads',
        element: <AdminLeads />,
      },
      {
        path: 'orders',
        element: <AdminOrders />,
      },
      {
        path: 'offers',
        element: <AdminOffers />,
      },
      {
        path: 'growth',
        element: <AdminGrowth />,
      },
      {
        path: 'homepage',
        element: <AdminHomepage />,
      },
      {
        path: 'products',
        element: <AdminProducts />,
      },
      {
        path: 'search-console',
        element: <AdminSearchConsole />,
      },
      {
        path: 'seo-studio',
        element: <AdminSeoStudio />,
      },
      {
        path: 'categories',
        element: <AdminCategories />,
      },
      {
        path: 'banners',
        element: <AdminBanners />,
      },
      {
        path: 'blogs',
        element: <AdminBlogs />,
      },
      {
        path: 'testimonials',
        element: <AdminTestimonials />,
      },
      {
        path: 'faqs',
        element: <AdminFAQs />,
      },
      {
        path: 'media',
        element: <AdminMedia />,
      },
      {
        path: 'contact',
        element: <AdminContact />,
      },
      {
        path: 'footer',
        element: <AdminFooter />,
      },
      {
        path: 'settings',
        element: <AdminSettings />,
      },
      {
        path: 'calendar',
        element: <AdminCalendar />,
      },
      {
        path: 'content',
        element: <AdminContent />,
      },
      {
        path: 'campaigns',
        element: <AdminCampaigns />,
      },
      {
        path: 'analytics',
        element: <AdminAnalytics />,
      },
      {
        path: 'inbox',
        element: <AdminInbox />,
      },
      {
        path: 'ai-assistant',
        element: <AdminAIAssistant />,
      },
      {
        path: 'reports',
        element: <AdminReports />,
      },
      {
        path: 'customers',
        element: <AdminCustomers />,
      },
    ],
  },
]);
