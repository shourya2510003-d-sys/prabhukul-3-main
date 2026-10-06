import re
with open('src/services/db.js', 'r') as f:
    content = f.read()

migration_code = """  // Force update bestSellers video to the permanent mp4
  if (!localStorage.getItem('pk_migrated_permanent_video')) {
    const currentHp = localStorage.getItem(STORAGE_KEYS.HOMEPAGE);
    if (currentHp) {
      try {
        const parsedHp = JSON.parse(currentHp);
        if (!parsedHp.blocks) parsedHp.blocks = {};
        if (!parsedHp.blocks.bestSellers) parsedHp.blocks.bestSellers = { enabled: true, heading: 'Best Sellers' };
        parsedHp.blocks.bestSellers.videoUrl = '/assets/videos/brand-video.mp4';
        saveToStorage(STORAGE_KEYS.HOMEPAGE, parsedHp);
      } catch(e) {}
    }
    localStorage.setItem('pk_migrated_permanent_video', 'true');
  }
"""

content = re.sub(r'  // Force update Instagram Links\n  if \(\!localStorage\.getItem\(\'pk_migrated_social_links\'\)\) \{.*?\n  \}', migration_code + "\n  // Force update Instagram Links\n  if (!localStorage.getItem('pk_migrated_social_links')) {", content, flags=re.DOTALL)


with open('src/services/db.js', 'w') as f:
    f.write(content)

