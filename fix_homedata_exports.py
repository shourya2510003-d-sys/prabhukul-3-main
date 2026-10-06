import re
with open('src/data/homeData.js', 'r') as f:
    content = f.read()

content = content.replace("const popHing1", "export const popHing1")
content = content.replace("const blogImg", "export const blogImg")
content = content.replace("const hingCatImg", "export const hingCatImg")
content = content.replace("const digestiveCatImg", "export const digestiveCatImg")
content = content.replace("const teaCatImg", "export const teaCatImg")
content = content.replace("const hingDanaCatImg", "export const hingDanaCatImg")
content = content.replace("const allProductsCatImg", "export const allProductsCatImg")
content = content.replace("const popHing2", "export const popHing2")

with open('src/data/homeData.js', 'w') as f:
    f.write(content)
