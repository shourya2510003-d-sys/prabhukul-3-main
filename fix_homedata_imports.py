import re

with open('src/data/homeData.js', 'r') as f:
    content = f.read()

content = re.sub(r"import\s+([a-zA-Z0-9_]+)\s+from\s+'\.\./assets/images/([^']+)'\s*;", r"const \1 = '/assets/images/\2';", content)

with open('src/data/homeData.js', 'w') as f:
    f.write(content)
