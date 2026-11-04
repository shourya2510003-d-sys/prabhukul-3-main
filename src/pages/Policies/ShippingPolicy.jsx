import React from 'react';
import SEO from '../../components/common/SEO';

export default function ShippingPolicy() {
  return (
    <>
      <SEO 
        title="Shipping Policy" 
        description="Shipping and delivery information for Shree Prabhukul Hing." 
      />
      <div className="bg-[#FAF6F0] py-16 lg:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl shadow-xl border border-[#E6B747]/20 p-8 md:p-12">
            <h1 className="font-serif text-3xl md:text-5xl font-bold text-[#2D0B0C] mb-4 text-center">Shipping Policy</h1>
            <p className="text-center text-[#5C534E] text-sm md:text-base font-medium mb-12">Effective Date: 5 October 2026</p>
            
            <div className="prose prose-stone max-w-none text-[#5C534E] leading-relaxed space-y-6">
              <p>Welcome to Shree Prabhukul Hing. We are committed to delivering your orders safely and on time.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">1. Shipping Availability</h2>
              <p>We currently ship our products:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Across India</li>
                <li>To selected international destinations</li>
              </ul>
              <p>International shipping availability may depend on the destination country's customs regulations, import restrictions and courier service availability.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">2. Order Processing</h2>
              <p>Orders are generally processed and dispatched within 1–2 business days after successful payment confirmation.</p>
              <p>Orders placed on Sundays or public holidays may be processed on the next business day.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">3. Estimated Delivery Time</h2>
              <h3 className="font-bold text-[#2D0B0C]">Domestic Orders</h3>
              <p>Orders within India are generally delivered within 3–7 working days after dispatch.</p>
              <h3 className="font-bold text-[#2D0B0C] mt-4">International Orders</h3>
              <p>International delivery times may vary depending on the destination, customs clearance and courier service. Customers may be contacted if additional information is required for customs or delivery.</p>
              <p>Delivery estimates are indicative and may be affected by circumstances beyond our control.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">4. Shipping Charges</h2>
              <p>Shipping charges, if applicable, will be displayed at checkout before the order is confirmed.</p>
              <p>International orders may be subject to additional customs duties, taxes, import fees or other charges imposed by the destination country. Such charges are the responsibility of the customer unless explicitly stated otherwise at checkout.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">5. Tracking</h2>
              <p>Where tracking is available, the tracking details will be shared with the customer after the order has been dispatched.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">6. Delayed or Lost Shipments</h2>
              <p>If your order is delayed beyond the expected delivery period, please contact us at <strong>7017268682</strong>.</p>
              <p>We will coordinate with the applicable courier service to investigate the shipment.</p>
              <p>Shree Prabhukul Hing is not responsible for delays caused by circumstances beyond our reasonable control, including natural disasters, strikes, customs delays, incorrect address information, courier disruptions or other unforeseen circumstances.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">7. Incorrect Address</h2>
              <p>Customers are responsible for providing an accurate and complete delivery address and contact number.</p>
              <p>If an order is returned because of an incorrect or incomplete address provided by the customer, additional shipping charges may apply for re-delivery.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">8. Contact Us</h2>
              <p>For shipping-related questions or assistance, please contact us:</p>
              <div className="bg-[#FAF6F0] p-6 rounded-xl mt-4 border border-[#E6B747]/20">
                <p className="mb-1"><strong>Shree Prabhukul Hing</strong></p>
                <p className="mb-1"><strong>Phone/WhatsApp:</strong> 7017268682</p>
                <p><strong>Website:</strong> prabhukul.com</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
