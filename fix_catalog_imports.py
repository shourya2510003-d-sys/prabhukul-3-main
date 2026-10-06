import re

with open('src/data/catalog.js', 'r') as f:
    content = f.read()

# Replace import statements with const string declarations
# import hingGoli1 from '../assets/images/hing-goli/img-1.png';
# becomes
# const hingGoli1 = '/assets/images/hing-goli/img-1.png';

content = re.sub(r"import\s+([a-zA-Z0-9_]+)\s+from\s+'\.\./assets/images/([^']+)'\s*;", r"const \1 = '/assets/images/\2';", content)

with open('src/data/catalog.js', 'w') as f:
    f.write(content)
