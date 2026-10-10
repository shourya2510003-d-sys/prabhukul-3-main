import sys

with open('src/routes/index.jsx', 'r') as f:
    content = f.read()

import_statement = "import Connect from '../pages/Connect/index.jsx';\n"
if "import Connect" not in content:
    # Insert after import ReturnRefundPolicy
    content = content.replace(
        "import ReturnRefundPolicy from '../pages/Policies/ReturnRefundPolicy';",
        "import ReturnRefundPolicy from '../pages/Policies/ReturnRefundPolicy';\n" + import_statement
    )

route_definition = """      {
        path: 'connect',
        element: <Connect />,
      },"""

if "path: 'connect'" not in content:
    # Insert before checkout
    content = content.replace(
        "      {\n        path: 'checkout',",
        route_definition + "\n      {\n        path: 'checkout',"
    )

with open('src/routes/index.jsx', 'w') as f:
    f.write(content)

