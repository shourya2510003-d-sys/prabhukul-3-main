import re

with open('src/services/db.js', 'r') as f:
    content = f.read()

# Replace localStorage.setItem(STORAGE_KEYS.PRODUCTS, ...) with saveToStorage(STORAGE_KEYS.PRODUCTS, ...)
# inside the reset blocks.

content = content.replace(
    "localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify([...mergedProducts, ...newManualProducts]));",
    "saveToStorage(STORAGE_KEYS.PRODUCTS, [...mergedProducts, ...newManualProducts]);"
)

content = content.replace(
    "localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(initialProducts));",
    "saveToStorage(STORAGE_KEYS.PRODUCTS, initialProducts);"
)

content = content.replace(
    "localStorage.setItem(STORAGE_KEYS.HOMEPAGE, JSON.stringify(finalHomepage));",
    "saveToStorage(STORAGE_KEYS.HOMEPAGE, finalHomepage);"
)

content = content.replace(
    "localStorage.setItem('pk_data_version', 'v10');",
    "localStorage.setItem('pk_data_version', 'v11');"
)

with open('src/services/db.js', 'w') as f:
    f.write(content)
