import { createBrowserRouter } from 'react-router-dom';
import RootLayout from '../layouts/RootLayout';
import Home from '../pages/Home';
import About from '../pages/About';
import OurStory from '../pages/OurStory';
import Shop from '../pages/Shop';
import IngredientsQuality from '../pages/IngredientsQuality';
import BestSellersPage from '../pages/BestSellers';
import WhyChooseUs from '../pages/WhyChooseUs';
import Recipes from '../pages/Recipes';
import Product from '../pages/Product';
import Contact from '../pages/Contact';
import BulkEnquiry from '../pages/BulkEnquiry';
import Blog from '../pages/Blog';
import FAQ from '../pages/FAQ';
import Privacy from '../pages/Privacy';
import Terms from '../pages/Privacy/Terms';
import NotFound from '../pages/NotFound';
import ShippingPolicy from '../pages/Policies/ShippingPolicy';
import TermsOfService from '../pages/Policies/TermsOfService';
import ReturnRefundPolicy from '../pages/Policies/ReturnRefundPolicy';
import Connect from '../pages/Connect/index.jsx';


import Checkout from '../pages/Checkout/index.jsx';

import AdminLayout from '../layouts/AdminLayout';
import AdminLogin from '../pages/Admin/Login';
import AdminDashboard from '../pages/Admin/Dashboard';
import AdminHomepage from '../pages/Admin/Homepage';
import AdminProducts from '../pages/Admin/Products';
import AdminCategories from '../pages/Admin/Categories';
import AdminBanners from '../pages/Admin/Banners';
import AdminBlogs from '../pages/Admin/Blogs';
import AdminTestimonials from '../pages/Admin/Testimonials';
import AdminFAQs from '../pages/Admin/FAQs';
import AdminMedia from '../pages/Admin/Media';
import AdminContact from '../pages/Admin/Contact';
import AdminFooter from '../pages/Admin/Footer';
import AdminSettings from '../pages/Admin/Settings';
import ConnectPage from '../pages/Connect';
import SmartRootDispatcher from '../pages/Connect/SmartRootDispatcher.jsx';
import AdminCalendar from '../pages/Admin/Calendar/index.jsx';
import AdminContent from '../pages/Admin/Content/index.jsx';
import AdminCampaigns from '../pages/Admin/Campaigns/index.jsx';
import AdminAnalytics from '../pages/Admin/Analytics/index.jsx';
import AdminInbox from '../pages/Admin/Inbox/index.jsx';
import AdminAIAssistant from '../pages/Admin/AIAssistant/index.jsx';
import AdminReports from '../pages/Admin/Reports/index.jsx';
import AdminOrders from '../pages/Admin/Orders/index.jsx';
import AdminLeads from '../pages/Admin/Leads/index.jsx';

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
        path: 'connect',
        element: <Connect />,
      },
      {
        path: 'checkout',
        element: <Checkout />,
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
    ],
  },
]);
