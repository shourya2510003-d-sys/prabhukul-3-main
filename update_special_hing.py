import re

with open('src/data/catalog.js', 'r') as f:
    content = f.read()

images_array = "[" + ", ".join([f"hingSpecial{i}" for i in range(1, 23)]) + "]"

def replacer(match):
    original = match.group(0)
    if 'images:' in original:
        original = re.sub(r'images:\s*\[[^\]]+\]', f'images: {images_array}', original)
    else:
        original = original.replace(' }', f', images: {images_array} }}')
    
    original = re.sub(r'image:\s*[a-zA-Z0-9_]+', 'image: hingSpecial1', original)
    return original

content = re.sub(r"\{ id: (15|16), title: 'Special Compound Hing Powder [^}]+}", replacer, content)

with open('src/data/catalog.js', 'w') as f:
    f.write(content)

print("Updated Special Compound Hing Powder")
