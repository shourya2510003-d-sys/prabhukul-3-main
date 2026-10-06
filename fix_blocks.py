import re
with open('src/services/db.js', 'r') as f:
    content = f.read()

content = content.replace("if (parsedCurrent.hero && parsedCurrent.hero.isImageManuallyEdited) {",
"""if (parsedCurrent.blocks) {
          finalHomepage.blocks = parsedCurrent.blocks;
        }
        if (parsedCurrent.hero && parsedCurrent.hero.isImageManuallyEdited) {""")

with open('src/services/db.js', 'w') as f:
    f.write(content)
