import re

with open('src/data/catalog.js', 'r') as f:
    content = f.read()

# Add imports for 22 images
imports = "\n".join([f"import hingSpecial{i} from '../assets/images/hing-special-compound/img-{i}.png';" for i in range(1, 23)])

# Insert imports at the top
content = content.replace("import hingCompound from '../assets/images/uploaded-hing-compound.jpg';", 
                          "import hingCompound from '../assets/images/uploaded-hing-compound.jpg';\n" + imports)

images_array = "[" + ", ".join([f"hingSpecial{i}" for i in range(1, 23)]) + "]"

# Update all Compound Hing Powder entries to use these images
def replacer(match):
    original = match.group(0)
    # If it already has images array, replace it, else add it
    if 'images:' in original:
        original = re.sub(r'images:\s*\[[^\]]+\]', f'images: {images_array}', original)
    else:
        original = original.replace(' }', f', images: {images_array} }}')
    
    # Update main image to use the first one
    original = re.sub(r'image:\s*[a-zA-Z0-9_]+', 'image: hingSpecial1', original)
    return original

content = re.sub(r"\{ id: (12|13|14|15|16|17), title: 'Compound Hing Powder [^}]+}", replacer, content)

with open('src/data/catalog.js', 'w') as f:
    f.write(content)

print("Updated catalog.js with hing images")
