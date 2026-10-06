import re
import os

with open('src/data/catalog.js', 'r') as f:
    content = f.read()

# Add imports
imports = []
# Choice
choice_imgs = len(os.listdir('src/assets/images/hing-download4/choice'))
imports.extend([f"import hingChoice{i} from '../assets/images/hing-download4/choice/img-{i}.png';" for i in range(1, choice_imgs + 1)])
# Prime
prime_imgs = len(os.listdir('src/assets/images/hing-download4/prime'))
imports.extend([f"import hingPrime{i} from '../assets/images/hing-download4/prime/img-{i}.png';" for i in range(1, prime_imgs + 1)])
# Classic
classic_imgs = len(os.listdir('src/assets/images/hing-download4/classic'))
imports.extend([f"import hingClassic{i} from '../assets/images/hing-download4/classic/img-{i}.png';" for i in range(1, classic_imgs + 1)])
# Select
select_imgs = len(os.listdir('src/assets/images/hing-download4/select'))
imports.extend([f"import hingSelect{i} from '../assets/images/hing-download4/select/img-{i}.png';" for i in range(1, select_imgs + 1)])

content = content.replace("import idealBox from '../assets/images/uploaded-ideal-box.jpg';", 
                          "import idealBox from '../assets/images/uploaded-ideal-box.jpg';\n" + "\n".join(imports))

# Arrays
choice_arr = "[" + ", ".join([f"hingChoice{i}" for i in range(1, choice_imgs + 1)]) + "]"
prime_arr = "[" + ", ".join([f"hingPrime{i}" for i in range(1, prime_imgs + 1)]) + "]"
classic_arr = "[" + ", ".join([f"hingClassic{i}" for i in range(1, classic_imgs + 1)]) + "]"
select_arr = "[" + ", ".join([f"hingSelect{i}" for i in range(1, select_imgs + 1)]) + "]"

# Update Select Hing
def replace_select(match):
    original = match.group(0)
    if 'images:' in original:
        original = re.sub(r'images:\s*\[[^\]]+\]', f'images: {select_arr}', original)
    else:
        original = original.replace(' }', f', images: {select_arr} }}')
    original = re.sub(r'image:\s*[a-zA-Z0-9_]+', 'image: hingSelect1', original)
    return original

content = re.sub(r"\{ id: (9|10|11), title: 'Select Hing [^}]+}", replace_select, content)

# Create new products
max_id = 20
new_products = f"""
  // CHOICE HING COMPOUND
  {{ id: {max_id+1}, title: 'Choice Hing Compound 25 GM', price: 90, originalPrice: 90, category: 'Hing', description: 'Choice premium hing compound.', rating: 4.8, image: hingChoice1, images: {choice_arr} }},
  {{ id: {max_id+2}, title: 'Choice Hing Compound 50 GM', price: 170, originalPrice: 170, category: 'Hing', description: 'Choice premium hing compound.', rating: 4.8, image: hingChoice1, images: {choice_arr} }},
  
  // PRIME HING COMPOUND
  {{ id: {max_id+3}, title: 'Prime Hing Compound 25 GM', price: 100, originalPrice: 100, category: 'Hing', description: 'Prime quality hing compound.', rating: 4.9, image: hingPrime1, images: {prime_arr} }},
  {{ id: {max_id+4}, title: 'Prime Hing Compound 50 GM', price: 190, originalPrice: 190, category: 'Hing', description: 'Prime quality hing compound.', rating: 4.9, image: hingPrime1, images: {prime_arr} }},

  // CLASSIC HING COMPOUND
  {{ id: {max_id+5}, title: 'Classic Hing Compound 50 GM', price: 200, originalPrice: 200, category: 'Hing', description: 'Classic hing compound.', rating: 4.9, image: hingClassic1, images: {classic_arr} }},
"""

# Append just before export default products;
content = content.replace("export default products;", new_products + "\nexport default products;")

with open('src/data/catalog.js', 'w') as f:
    f.write(content)

print("Updated catalog with Download 4 products")
