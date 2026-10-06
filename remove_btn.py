import re
with open('src/components/sections/BestSellers.jsx', 'r') as f:
    content = f.read()

content = re.sub(r'<button \s*onClick=\{\(\) => setIsMuted\(\!isMuted\)\}.*?</button>', '', content, flags=re.DOTALL)

with open('src/components/sections/BestSellers.jsx', 'w') as f:
    f.write(content)
