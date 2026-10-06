import re

with open('src/data/catalog.js', 'r') as f:
    content = f.read()

imports = "\n".join([f"import hingDana{i} from '../assets/images/hing-dana/img-{i}.png';" for i in range(1, 13)])
content = content.replace("import idealBox from '../assets/images/uploaded-ideal-box.jpg';", 
                          "import idealBox from '../assets/images/uploaded-ideal-box.jpg';\n" + imports)

images_array = "[" + ", ".join([f"hingDana{i}" for i in range(1, 13)]) + "]"

def replacer(match):
    original = match.group(0)
    if 'images:' in original:
        original = re.sub(r'images:\s*\[[^\]]+\]', f'images: {images_array}', original)
    else:
        original = original.replace(' }', f', images: {images_array} }}')
    
    original = re.sub(r'image:\s*[a-zA-Z0-9_]+', 'image: hingDana1', original)
    return original

content = re.sub(r"\{ id: (17|18|19|20), title: 'Pure Hing Dana [^}]+}", replacer, content)

with open('src/data/catalog.js', 'w') as f:
    f.write(content)

print("Updated Pure Hing Dana")
