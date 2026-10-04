import React from 'react';
import SEO from '../../components/common/SEO';

export default function ReturnRefundPolicy() {
  return (
    <>
      <SEO 
        title="Return & Refund Policy" 
        description="Return and Refund Policy for Shree Prabhukul Hing." 
      />
      <div className="bg-[#FAF6F0] py-16 lg:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl shadow-xl border border-[#E6B747]/20 p-8 md:p-12">
            <h1 className="font-serif text-3xl md:text-5xl font-bold text-[#2D0B0C] mb-4 text-center">Return & Refund Policy</h1>
            <p className="text-center text-[#5C534E] text-sm md:text-base font-medium mb-12">Effective Date: 5 October 2026</p>
            
            <div className="prose prose-stone max-w-none text-[#5C534E] leading-relaxed space-y-6">
              <p>At Shree Prabhukul Hing, we take care to provide our customers with quality products. Because our products are food/spice products, certain restrictions apply to returns.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">1. Return Eligibility</h2>
              <p>We accept return or replacement requests within 7 days of delivery only in the following circumstances:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>The product received is damaged.</li>
                <li>The product received is defective.</li>
                <li>The wrong product was delivered.</li>
                <li>The order is materially different from the product ordered.</li>
              </ul>
              <p>The product may need to be returned or made available for inspection before a replacement or refund is processed.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">2. Non-Returnable Products</h2>
              <p>For hygiene and food-safety reasons, opened, used or partially consumed food/spice products are not eligible for return or refund, except where required by applicable law.</p>
              <p>Products that have been damaged after delivery due to improper handling, storage or use may also not qualify for return or refund.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">3. Damaged or Wrong Product</h2>
              <p>If you receive a damaged, defective or incorrect product, please contact us within 7 days of delivery at:</p>
              <p><strong>Phone/WhatsApp:</strong> 7017216683</p>
              <p>Please provide:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Order number</li>
                <li>Description of the issue</li>
                <li>Clear photographs/videos of the product and packaging</li>
                <li>Any other information reasonably required to verify the issue</li>
              </ul>
              <p>We will review the request and, where applicable, arrange a replacement or refund.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">4. Replacement</h2>
              <p>Where a replacement is approved, we may send the correct or replacement product subject to availability.</p>
              <p>If the replacement product is unavailable, we may provide an appropriate refund instead.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">5. Refunds</h2>
              <p>If a refund is approved, it may be issued through the original payment method or another suitable refund method, depending on the circumstances and payment provider.</p>
              <p>The time required for the refund to reflect in your account may depend on the payment gateway, bank or financial institution.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">6. Shipping Charges</h2>
              <p>Where the return or replacement is due to an error on our part, such as delivery of a wrong, damaged or defective product, applicable return/replacement shipping costs will generally be handled by us.</p>
              <p>Returns for reasons not covered under this policy may not be accepted.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">7. Order Cancellation</h2>
              <p>Cancellation requests should be made as soon as possible after placing the order and before dispatch.</p>
              <p>Once an order has been dispatched, cancellation may not be possible.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">8. International Orders</h2>
              <p>For international orders, customers are responsible for ensuring that the ordered products can legally be imported into their destination country.</p>
              <p>Customs duties, taxes, import restrictions and other charges imposed by the destination country may apply.</p>
              <p>Refunds for orders affected by customs restrictions may be subject to the circumstances of the individual case.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">9. Refund/Return Approval</h2>
              <p>Submitting a return or refund request does not automatically guarantee approval.</p>
              <p>Each request will be reviewed based on the condition of the product, the reason for the request and the information provided by the customer.</p>

              <h2 className="font-serif text-xl font-bold text-[#2D0B0C] mt-8 mb-4 border-b border-gray-100 pb-2">10. Contact Us</h2>
              <p>For return, replacement or refund requests, please contact:</p>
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
