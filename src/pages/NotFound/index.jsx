import React, { useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import SEO from '../../components/common/SEO';

export default function NotFound() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const path = location.pathname.toLowerCase();

    // 1. Old WordPress WooCommerce Product Category & Tags -> Redirect to Shop
    if (
      path.includes('/product-tag/') ||
      path.includes('/product-category/') ||
      path.includes('/category/') ||
      path.includes('/tag/') ||
      path.includes('/shop-2')
    ) {
      navigate('/shop', { replace: true });
      return;
    }

    // 2. Old Home / Landing page variants -> Redirect to Home
    if (path.includes('/home-1') || path.includes('/home-2')) {
      navigate('/home', { replace: true });
      return;
    }

    // 3. Old Blog / Year Archives / Date posts -> Redirect to Blog
    if (path.includes('/2023/') || path.includes('/2024/') || path.includes('/health-benefits')) {
      navigate('/blog', { replace: true });
      return;
    }

    // 4. Old About URL -> Redirect to About
    if (path.includes('about')) {
      navigate('/about-us', { replace: true });
      return;
    }

    // Tell search engine bots not to index true 404s
    const metaTag = document.querySelector('meta[name="robots"]');
    if (metaTag) {
      metaTag.setAttribute('content', 'noindex, nofollow');
    }
  }, [location.pathname, navigate]);

  return (
    <>
      <SEO 
        title="Page Not Found" 
        description="The page you are looking for does not exist." 
      />
      <div className="py-16 bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center max-w-2xl mx-auto my-12">
        <h1 className="text-4xl font-extrabold text-[#8D1B1C] mb-4">404</h1>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Page Not Found</h2>
        <p className="text-gray-500 mb-8 text-sm">
          Sorry, the page you are looking for could not be found or has been relocated.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-sm font-bold rounded-full text-white bg-[#8D1B1C] hover:bg-[#5C161A] transition shadow-md"
        >
          Go Back Home
        </Link>
      </div>
    </>
  );
}
