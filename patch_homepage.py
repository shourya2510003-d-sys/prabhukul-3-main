import re

with open('src/services/db.js', 'r') as f:
    content = f.read()

# Smart merge for Homepage
homepage_merge = """
  if (!localStorage.getItem(STORAGE_KEYS.HOMEPAGE) || needsHomepageReset) {
    let finalHomepage = JSON.parse(JSON.stringify(initialHomepage));
    const currentHomepage = localStorage.getItem(STORAGE_KEYS.HOMEPAGE);
    
    if (currentHomepage) {
      try {
        const parsedCurrent = JSON.parse(currentHomepage);
        // Preserve video background
        if (parsedCurrent.hero && parsedCurrent.hero.backgroundVideo) {
          finalHomepage.hero.backgroundVideo = parsedCurrent.hero.backgroundVideo;
        }
        if (parsedCurrent.hero && parsedCurrent.hero.backgroundVideoMobile) {
          finalHomepage.hero.backgroundVideoMobile = parsedCurrent.hero.backgroundVideoMobile;
        }
        // Preserve manual images
        if (parsedCurrent.hero && parsedCurrent.hero.isImageManuallyEdited) {
          finalHomepage.hero.image = parsedCurrent.hero.image;
          finalHomepage.hero.isImageManuallyEdited = true;
        }
        if (parsedCurrent.hero && parsedCurrent.hero.mobileImage) {
          finalHomepage.hero.mobileImage = parsedCurrent.hero.mobileImage;
        }
      } catch(e) {}
    }
    
    localStorage.setItem(STORAGE_KEYS.HOMEPAGE, JSON.stringify(finalHomepage));
  }
"""

content = re.sub(
    r"if \(\!localStorage\.getItem\(STORAGE_KEYS\.HOMEPAGE\) \|\| needsHomepageReset\) \{.*?localStorage\.setItem\(STORAGE_KEYS\.HOMEPAGE, JSON\.stringify\(homeDataObj\)\);\n  \}",
    homepage_merge.strip(),
    content,
    flags=re.DOTALL
)

with open('src/services/db.js', 'w') as f:
    f.write(content)
