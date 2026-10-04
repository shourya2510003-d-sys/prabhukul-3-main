import React from 'react';
import SEO from '../../components/common/SEO';

export default function TermsOfService() {
  return (
    <>
      <SEO 
        title="Terms of Service" 
        description="Terms of Service for using prabhukul.com and purchasing our products." 
      />
      <div className="bg-[#FAF6F0] py-16 lg:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl shadow-xl border border-[#E6B747]/20 p-8 md:p-12">
            <h1 className="font-serif text-3xl md:text-5xl font-bold text-[#2D0B0C] mb-4 text-center">Terms of Service</h1>
            <p className="text-center text-[#5C534E] text-sm md:text-base font-medium mb-12">Effective Date: 5 October 2026</p>
            
            <div className="prose prose-stone max-w-none text-[#5C534E] leading-relaxed space-y-6">
              <p>Welcome to prabhukul.com, operated by Shree Prabhukul Hing.</p>
              <p>By accessing or using our website and purchasing our products, you agree to be bound by these Terms of Service.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">1. Use of Website</h2>
              <p>You agree to use this website only for lawful purposes and in accordance with these Terms.</p>
              <p>You must not misuse the website, attempt to gain unauthorized access, interfere with its operation, or use the website for fraudulent or unlawful activities.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">2. Products and Product Information</h2>
              <p>We make reasonable efforts to ensure that product descriptions, images, prices and other information displayed on our website are accurate.</p>
              <p>However, minor variations in colour, packaging or appearance may occur.</p>
              <p>Food products should be stored and consumed according to the instructions provided on the product packaging.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">3. Orders</h2>
              <p>When you place an order through our website, you are making an offer to purchase the selected products.</p>
              <p>We reserve the right to accept, reject or cancel an order in certain circumstances, including:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Product availability issues</li>
                <li>Pricing or listing errors</li>
                <li>Suspected fraudulent transactions</li>
                <li>Incorrect customer information</li>
                <li>Delivery restrictions</li>
              </ul>
              <p>If an order is cancelled after payment has been received, the applicable amount will be refunded according to our Refund Policy.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">4. Pricing and Payments</h2>
              <p>All product prices displayed on the website are subject to change without prior notice.</p>
              <p>The applicable price at the time of placing an order will generally apply to that order.</p>
              <p>Cash on Delivery (COD) is currently not available.</p>
              <p>Orders must be paid through the payment methods made available on the website.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">5. Cancellation</h2>
              <p>Order cancellation may be possible only before the order has been processed or dispatched.</p>
              <p>Once an order has been dispatched, cancellation may not be possible.</p>
              <p>Customers should contact us at <strong>7017216683</strong> as soon as possible if they wish to request a cancellation.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">6. Returns and Refunds</h2>
              <p>Returns and refunds are governed by our Return & Refund Policy.</p>
              <p>Because our products are food/spice products, opened or used products are generally not eligible for return for hygiene and food-safety reasons.</p>
              <p>Damaged, defective or incorrectly delivered products may qualify for replacement or refund subject to verification.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">7. Intellectual Property</h2>
              <p>All content available on prabhukul.com, including logos, product images, text, graphics, designs and other materials, belongs to or is used lawfully by Shree Prabhukul Hing.</p>
              <p>You may not reproduce, copy, distribute or commercially exploit our content without prior written permission.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">8. Third-Party Services</h2>
              <p>Our website may use third-party payment gateways, courier services, analytics services or other service providers.</p>
              <p>Use of such services may also be subject to the terms and policies of the respective third parties.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">9. Limitation of Liability</h2>
              <p>To the extent permitted by applicable law, Shree Prabhukul Hing shall not be liable for indirect or consequential losses arising from the use of the website or delays caused by circumstances beyond our reasonable control.</p>
              <p>Nothing in these Terms is intended to exclude any rights or protections that cannot legally be excluded under applicable law.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">10. Changes to These Terms</h2>
              <p>We reserve the right to update or modify these Terms of Service at any time.</p>
              <p>Changes will become effective when published on this website.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">11. Contact Us</h2>
              <p>For questions regarding these Terms, please contact:</p>
              <div className="bg-[#FAF6F0] p-6 rounded-xl mt-4 border border-[#E6B747]/20">
                <p className="mb-1"><strong>Shree Prabhukul Hing</strong></p>
                <p className="mb-1"><strong>Phone/WhatsApp:</strong> 7017216683</p>
                <p><strong>Website:</strong> prabhukul.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
