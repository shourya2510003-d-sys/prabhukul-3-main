import os
import glob
import shutil
import re

folder = "/Users/apple/Documents/Kalvix Nexus Dealing Projects/Prabhukul/image gallery/Download 5"
images = sorted(glob.glob(os.path.join(folder, "*.png")))

mapping = {
    'aamPapad': [0, 3, 5, 10, 26, 27],
    'hingPeda': [1, 7, 15, 16, 18, 24],
    'patharHajam': [2, 8, 11, 25],
    'candy': [4, 6, 9],
    'pudinaWati': [12, 17, 22, 23],
    'anardana': [13, 14, 19, 20, 21]
}

dest_base = "src/assets/images/digestives-download5"
os.makedirs(dest_base, exist_ok=True)

imports = []
arrays = {}

for category, indices in mapping.items():
    cat_folder = os.path.join(dest_base, category)
    os.makedirs(cat_folder, exist_ok=True)
    count = 1
    arr_elements = []
    for idx in indices:
        if idx < len(images):
            shutil.copy(images[idx], os.path.join(cat_folder, f"img-{count}.png"))
            var_name = f"{category}{count}"
            imports.append(f"import {var_name} from '../assets/images/digestives-download5/{category}/img-{count}.png';")
            arr_elements.append(var_name)
            count += 1
    arrays[category] = "[" + ", ".join(arr_elements) + "]"
    
with open('src/data/catalog.js', 'r') as f:
    content = f.read()

# Append imports
content = content.replace("import digestivesImg from '../assets/images/hero-yellow-box.png';", 
                          "import digestivesImg from '../assets/images/hero-yellow-box.png';\n" + "\n".join(imports))

# Update catalog entries
def update_entry(id_str, cat_key):
    global content
    arr_str = arrays[cat_key]
    first_img = f"{cat_key}1"
    
    def replacer(match):
        original = match.group(0)
        if 'images:' in original:
            original = re.sub(r'images:\s*\[[^\]]+\]', f'images: {arr_str}', original)
        else:
            original = original.replace(' }', f', images: {arr_str} }}')
        original = re.sub(r'image:\s*[a-zA-Z0-9_]+', f'image: {first_img}', original)
        return original
    
    content = re.sub(r"\{ id: " + id_str + r", title:[^}]+}", replacer, content)

update_entry('22', 'aamPapad')
update_entry('23', 'hingPeda')
update_entry('25', 'candy')
update_entry('26', 'patharHajam')
update_entry('24', 'pudinaWati')
update_entry('27', 'anardana')

with open('src/data/catalog.js', 'w') as f:
    f.write(content)

print("Images organized and catalog updated.")
