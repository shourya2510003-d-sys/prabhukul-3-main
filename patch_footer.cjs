const fs = require('fs');
let content = fs.readFileSync('src/components/layout/Footer.jsx', 'utf8');

const oldSupportBlock = `            <ul className="space-y-2">
              {footerData.support.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="text-[12px] text-gray-400 hover:text-[#E6B747] transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>`;

const newSupportBlock = `            <ul className="space-y-2">
              <li>
                <Link to="/faq" className="text-[12px] text-gray-400 hover:text-[#E6B747] transition-colors">FAQs</Link>
              </li>
              <li>
                <Link to="/shipping-policy" className="text-[12px] text-gray-400 hover:text-[#E6B747] transition-colors">Shipping Policy</Link>
              </li>
              <li>
                <Link to="/terms-of-service" className="text-[12px] text-gray-400 hover:text-[#E6B747] transition-colors">Terms of Service</Link>
              </li>
              <li>
                <Link to="/return-and-refund-policy" className="text-[12px] text-gray-400 hover:text-[#E6B747] transition-colors">Return & Refund Policy</Link>
              </li>
            </ul>`;

content = content.replace(oldSupportBlock, newSupportBlock);
fs.writeFileSync('src/components/layout/Footer.jsx', content);
