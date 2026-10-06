import re

with open('src/data/catalog.js', 'r') as f:
    content = f.read()

# Add imports
imports = """
import teaPremium1 from '../assets/images/tea-premium-1.png';
import teaPremium2 from '../assets/images/tea-premium-2.png';
import teaPremium3 from '../assets/images/tea-premium-3.png';
import teaDiamond1 from '../assets/images/tea-diamond-1.png';
import teaDiamond2 from '../assets/images/tea-diamond-2.png';
import teaDiamond3 from '../assets/images/tea-diamond-3.png';
import teaDiamond4 from '../assets/images/tea-diamond-4.png';
import teaDiamond5 from '../assets/images/tea-diamond-5.png';
"""

content = content.replace("import teaPremium from '../assets/images/uploaded-tea-premium.jpg';", 
                          "import teaPremium from '../assets/images/uploaded-tea-premium.jpg';\n" + imports)

# Update product 31 (Premium Tea)
content = re.sub(r"\{ id: 31, title: 'Premium Tea 250 GM',[^}]+\}", 
                 "{ id: 31, title: 'Premium Tea 250 GM', price: 110, originalPrice: 110, category: 'Tea', description: 'Premium quality tea leaves.', rating: 4.8, image: teaPremium1, images: [teaPremium1, teaPremium2, teaPremium3] },\n  { id: 32, title: 'Diamond Tea 250 GM', price: 120, originalPrice: 120, category: 'Tea', description: 'Premium Diamond tea leaves.', rating: 4.9, image: teaDiamond1, images: [teaDiamond4, teaDiamond1, teaDiamond2, teaDiamond3, teaDiamond5] }", 
                 content)

with open('src/data/catalog.js', 'w') as f:
    f.write(content)

print("Updated catalog.js")
