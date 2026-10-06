with open('src/data/catalog.js', 'r') as f:
    content = f.read()

content = content.replace("const idealBox = '/assets/images/product-ideal-box.jpg';", "const idealBox = '/assets/images/product-ideal-box.jpg';\nconst localHingImg = '/assets/images/local-hing-uploaded.jpg';")

content = content.replace(
    "{ id: 5, title: 'Local Hing (Granular / Powder) 5 GM', price: 10, originalPrice: 10, category: 'Hing', description: 'Local hing powder.', rating: 4.5, image: idealBox },",
    "{ id: 5, title: 'Local Hing (Granular / Powder) 5 GM', price: 10, originalPrice: 10, category: 'Hing', description: 'Local hing powder.', rating: 4.5, image: localHingImg },"
)
content = content.replace(
    "{ id: 6, title: 'Local Hing (Granular / Powder) 10 GM', price: 20, originalPrice: 20, category: 'Hing', description: 'Local hing powder.', rating: 4.5, image: idealBox },",
    "{ id: 6, title: 'Local Hing (Granular / Powder) 10 GM', price: 20, originalPrice: 20, category: 'Hing', description: 'Local hing powder.', rating: 4.5, image: localHingImg },"
)
content = content.replace(
    "{ id: 7, title: 'Local Hing (Granular / Powder) 25 GM', price: 45, originalPrice: 45, category: 'Hing', description: 'Local hing powder.', rating: 4.5, image: idealBox },",
    "{ id: 7, title: 'Local Hing (Granular / Powder) 25 GM', price: 45, originalPrice: 45, category: 'Hing', description: 'Local hing powder.', rating: 4.5, image: localHingImg },"
)
content = content.replace(
    "{ id: 8, title: 'Local Hing (Granular / Powder) 50 GM', price: 85, originalPrice: 85, category: 'Hing', description: 'Local hing powder.', rating: 4.5, image: idealBox },",
    "{ id: 8, title: 'Local Hing (Granular / Powder) 50 GM', price: 85, originalPrice: 85, category: 'Hing', description: 'Local hing powder.', rating: 4.5, image: localHingImg },"
)

with open('src/data/catalog.js', 'w') as f:
    f.write(content)
