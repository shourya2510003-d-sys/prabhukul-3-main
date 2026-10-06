import re

with open('src/services/db.js', 'r') as f:
    content = f.read()

replacement = """  if (needsProductsReset) {
    if (currentProducts) {
      try {
        const parsedCurrent = JSON.parse(currentProducts);
        const mergedProducts = initialProducts.map(initProd => {
          const currProd = parsedCurrent.find(p => p.id === initProd.id);
          if (currProd) {
            return {
              ...initProd,
              image: currProd.isImageManuallyEdited ? currProd.image : initProd.image,
              images: currProd.isImageManuallyEdited ? currProd.images : initProd.images,
              isImageManuallyEdited: currProd.isImageManuallyEdited
            };
          }
          return initProd;
        });
        const newManualProducts = parsedCurrent.filter(p => !initialProducts.some(ip => ip.id === p.id));
        localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify([...mergedProducts, ...newManualProducts]));
      } catch(e) {
        localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(initialProducts));
      }
    } else {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(initialProducts));
    }
  }"""

content = content.replace("  if (needsProductsReset) {\n    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(initialProducts));\n  }", replacement)

content = content.replace("localStorage.getItem('pk_data_version') !== 'v8'", "localStorage.getItem('pk_data_version') !== 'v9'")
content = content.replace("localStorage.setItem('pk_data_version', 'v8')", "localStorage.setItem('pk_data_version', 'v9')")

with open('src/services/db.js', 'w') as f:
    f.write(content)
