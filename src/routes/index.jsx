import React, { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import RootLayout from '../layouts/RootLayout';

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
const Home = withSuspense(lazy(() => import('../pages/Home')));
const SmartRootDispatcher = withSuspense(lazy(() => import('../pages/Connect/SmartRootDispatcher.jsx')));
const ConnectPage = withSuspense(lazy(() => import('../pages/Connect')));
const Shop = withSuspense(lazy(() => import('../pages/Shop')));
const About = withSuspense(lazy(() => import('../pages/About')));
const OurStory = withSuspense(lazy(() => import('../pages/OurStory')));
const IngredientsQuality = withSuspense(lazy(() => import('../pages/IngredientsQuality')));
const BestSellersPage = withSuspense(lazy(() => import('../pages/BestSellers')));
const WhyChooseUs = withSuspense(lazy(() => import('../pages/WhyChooseUs')));
const Recipes = withSuspense(lazy(() => import('../pages/Recipes')));
const Product = withSuspense(lazy(() => import('../pages/Product')));
const Contact = withSuspense(lazy(() => import('../pages/Contact')));
const BulkEnquiry = withSuspense(lazy(() => import('../pages/BulkEnquiry')));
const Blog = withSuspense(lazy(() => import('../pages/Blog')));
const FAQ = withSuspense(lazy(() => import('../pages/FAQ')));
const Privacy = withSuspense(lazy(() => import('../pages/Privacy')));
const Terms = withSuspense(lazy(() => import('../pages/Privacy/Terms')));
const NotFound = withSuspense(lazy(() => import('../pages/NotFound')));
const ShippingPolicy = withSuspense(lazy(() => import('../pages/Policies/ShippingPolicy')));
const TermsOfService = withSuspense(lazy(() => import('../pages/Policies/TermsOfService')));
const ReturnRefundPolicy = withSuspense(lazy(() => import('../pages/Policies/ReturnRefundPolicy')));
const Checkout = withSuspense(lazy(() => import('../pages/Checkout/index.jsx')));
const CustomerAuthPage = withSuspense(lazy(() => import('../pages/Customer/Auth/index.jsx')));
const CustomerProfile = withSuspense(lazy(() => import('../pages/Customer/Profile/index.jsx')));

// Admin Portal Pages (Completely isolated into separate deferred bundle)
const AdminLayout = withSuspense(lazy(() => import('../layouts/AdminLayout')));
const AdminLogin = withSuspense(lazy(() => import('../pages/Admin/Login')));
const AdminDashboard = withSuspense(lazy(() => import('../pages/Admin/Dashboard')));
const AdminHomepage = withSuspense(lazy(() => import('../pages/Admin/Homepage')));
const AdminProducts = withSuspense(lazy(() => import('../pages/Admin/Products')));
const AdminCategories = withSuspense(lazy(() => import('../pages/Admin/Categories')));
const AdminBanners = withSuspense(lazy(() => import('../pages/Admin/Banners')));
const AdminBlogs = withSuspense(lazy(() => import('../pages/Admin/Blogs')));
const AdminTestimonials = withSuspense(lazy(() => import('../pages/Admin/Testimonials')));
const AdminFAQs = withSuspense(lazy(() => import('../pages/Admin/FAQs')));
const AdminMedia = withSuspense(lazy(() => import('../pages/Admin/Media')));
const AdminContact = withSuspense(lazy(() => import('../pages/Admin/Contact')));
const AdminFooter = withSuspense(lazy(() => import('../pages/Admin/Footer')));
const AdminSettings = withSuspense(lazy(() => import('../pages/Admin/Settings')));
const AdminCalendar = withSuspense(lazy(() => import('../pages/Admin/Calendar/index.jsx')));
const AdminContent = withSuspense(lazy(() => import('../pages/Admin/Content/index.jsx')));
const AdminCampaigns = withSuspense(lazy(() => import('../pages/Admin/Campaigns/index.jsx')));
const AdminAnalytics = withSuspense(lazy(() => import('../pages/Admin/Analytics/index.jsx')));
const AdminInbox = withSuspense(lazy(() => import('../pages/Admin/Inbox/index.jsx')));
const AdminAIAssistant = withSuspense(lazy(() => import('../pages/Admin/AIAssistant/index.jsx')));
const AdminReports = withSuspense(lazy(() => import('../pages/Admin/Reports/index.jsx')));
const AdminOrders = withSuspense(lazy(() => import('../pages/Admin/Orders/index.jsx')));
const AdminLeads = withSuspense(lazy(() => import('../pages/Admin/Leads/index.jsx')));
const AdminCustomers = withSuspense(lazy(() => import('../pages/Admin/Customers/index.jsx')));

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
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
        path: 'homepage',
        element: <AdminHomepage />,
      },
      {
        path: 'products',
        element: <AdminProducts />,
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
