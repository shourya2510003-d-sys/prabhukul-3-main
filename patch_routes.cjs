const fs = require('fs');
let content = fs.readFileSync('src/routes/index.jsx', 'utf8');

const importsToAdd = `
import ShippingPolicy from '../pages/Policies/ShippingPolicy';
import TermsOfService from '../pages/Policies/TermsOfService';
import ReturnRefundPolicy from '../pages/Policies/ReturnRefundPolicy';
`;

content = content.replace(
  "import NotFound from '../pages/NotFound';",
  `import NotFound from '../pages/NotFound';${importsToAdd}`
);

const routesToAdd = `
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
      },`;

content = content.replace(
  "      {\n        path: 'terms',\n        element: <Terms />,\n      },",
  `      {\n        path: 'terms',\n        element: <Terms />,\n      },${routesToAdd}`
);

fs.writeFileSync('src/routes/index.jsx', content);
