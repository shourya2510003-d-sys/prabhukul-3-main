import re

with open('src/pages/Admin/Products.jsx', 'r') as f:
    content = f.read()

replacement = """    if (editingProduct) {
      payload.id = editingProduct.id;
      if (formFields.image !== editingProduct.image) {
        payload.isImageManuallyEdited = true;
      }
      payload.images = editingProduct.images; // preserve gallery
      if (formFields.image !== editingProduct.image) {
        // if image changed, maybe update first image in gallery?
        if (payload.images && payload.images.length > 0) {
            payload.images = [formFields.image, ...payload.images.slice(1)];
        } else {
            payload.images = [formFields.image];
        }
      }
    } else {
      if (formFields.image) {
        payload.isImageManuallyEdited = true;
        payload.images = [formFields.image];
      }
    }"""

content = content.replace("    if (editingProduct) {\n      payload.id = editingProduct.id;\n    }", replacement)

with open('src/pages/Admin/Products.jsx', 'w') as f:
    f.write(content)
