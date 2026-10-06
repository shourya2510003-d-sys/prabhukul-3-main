import os
import glob
import shutil
import re

# Download 6 - Amla Candy
dl6_images = sorted(glob.glob("/Users/apple/Documents/Kalvix Nexus Dealing Projects/Prabhukul/image gallery/Download 6/*.png"))
os.makedirs("src/assets/images/digestives-download6/amlaCandy", exist_ok=True)
amla_imports = []
amla_vars = []
for i, img in enumerate(dl6_images, 1):
    dest = f"src/assets/images/digestives-download6/amlaCandy/img-{i}.png"
    shutil.copy(img, dest)
    var = f"amlaCandy{i}"
    amla_imports.append(f"import {var} from '../assets/images/digestives-download6/amlaCandy/img-{i}.png';")
    amla_vars.append(var)

# Hing Goli
goli_images = sorted(glob.glob("/Users/apple/Documents/Kalvix Nexus Dealing Projects/Prabhukul/image gallery/prabhukul hing goli/Download/*.png"))
os.makedirs("src/assets/images/hing-goli", exist_ok=True)
goli_imports = []
goli_vars = []
for i, img in enumerate(goli_images, 1):
    dest = f"src/assets/images/hing-goli/img-{i}.png"
    shutil.copy(img, dest)
    var = f"hingGoli{i}"
    goli_imports.append(f"import {var} from '../assets/images/hing-goli/img-{i}.png';")
    goli_vars.append(var)

# Download 7 - Special Compound Hing Jar
dl7_images = sorted(glob.glob("/Users/apple/Documents/Kalvix Nexus Dealing Projects/Prabhukul/image gallery/Download 7/*.png"))
os.makedirs("src/assets/images/hing-special-jar", exist_ok=True)
special_jar_imports = []
special_jar_vars = []
for i, img in enumerate(dl7_images, 1):
    dest = f"src/assets/images/hing-special-jar/img-{i}.png"
    shutil.copy(img, dest)
    var = f"specialJar{i}"
    special_jar_imports.append(f"import {var} from '../assets/images/hing-special-jar/img-{i}.png';")
    special_jar_vars.append(var)

with open('src/data/catalog.js', 'r') as f:
    content = f.read()

# Add imports
all_imports = "\n".join(amla_imports + goli_imports + special_jar_imports)
content = content.replace("import digestivesImg from '../assets/images/hero-yellow-box.png';", 
                          "import digestivesImg from '../assets/images/hero-yellow-box.png';\n" + all_imports)

# Arrays
amla_arr = "[" + ", ".join(amla_vars) + "]"
goli_arr = "[" + ", ".join(goli_vars) + "]"
special_jar_arr = "[" + ", ".join(special_jar_vars) + "]"

def update_entry(id_regex, arr_str, first_img):
    global content
    def replacer(match):
        original = match.group(0)
        if 'images:' in original:
            original = re.sub(r'images:\s*\[[^\]]+\]', f'images: {arr_str}', original)
        else:
            original = original.replace(' }', f', images: {arr_str} }}')
        original = re.sub(r'image:\s*[a-zA-Z0-9_]+', f'image: {first_img}', original)
        return original
    content = re.sub(r"\{ id: " + id_regex + r", title:[^}]+}", replacer, content)

update_entry('21', amla_arr, amla_vars[0])
update_entry('(1|2|3|4)', goli_arr, goli_vars[0])

# Since Download 7 is "Special Compound Hing" jars, let's append it to Special Compound Hing Powder or create new?
# Let's create new: "Special Compound Hing Jar"
max_id = 26 # We added up to 25 earlier (wait, we used max_id 20, then +5 = 25). So max is 25. Let's use 30, 31.
new_products = f"""
  // SPECIAL COMPOUND HING JAR
  {{ id: 30, title: 'Special Compound Hing Jar 50 GM', price: 200, originalPrice: 200, category: 'Hing', description: 'Special compound hing in jar.', rating: 4.9, image: {special_jar_vars[0]}, images: {special_jar_arr} }},
  {{ id: 31, title: 'Special Compound Hing Jar 100 GM', price: 380, originalPrice: 380, category: 'Hing', description: 'Special compound hing in jar.', rating: 4.9, image: {special_jar_vars[0]}, images: {special_jar_arr} }},
"""
content = content.replace("export default products;", new_products + "\nexport default products;")

with open('src/data/catalog.js', 'w') as f:
    f.write(content)

print("Remaining images organized and catalog updated.")
