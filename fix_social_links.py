import re
with open('src/services/db.js', 'r') as f:
    content = f.read()

migration_code = """  // One-time migration to force update local hing images (ids 5,6,7,8)
  if (!localStorage.getItem('pk_migrated_localHing_images_v2')) {
    const currentProducts = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    if (currentProducts) {
      try {
        const parsedCurrent = JSON.parse(currentProducts);
        let updated = false;
        parsedCurrent.forEach(p => {
          if ([5, 6, 7, 8].includes(p.id)) {
            p.image = '/assets/images/local-hing-uploaded.jpg';
            p.isImageManuallyEdited = false;
            updated = true;
          }
        });
        if (updated) {
          saveToStorage(STORAGE_KEYS.PRODUCTS, parsedCurrent);
        }
      } catch (e) {}
    }
    localStorage.setItem('pk_migrated_localHing_images_v2', 'true');
  }

  // Force update Instagram Links
  if (!localStorage.getItem('pk_migrated_social_links')) {
    const currentHp = localStorage.getItem(STORAGE_KEYS.HOMEPAGE);
    if (currentHp) {
      try {
        const parsedHp = JSON.parse(currentHp);
        if (parsedHp.blocks && parsedHp.blocks.socialFeed) {
          parsedHp.blocks.socialFeed.link1 = "https://www.instagram.com/reel/DdBr1BetsqC/?stkn=MWQ0MmllaW9wZmhzeA==";
          parsedHp.blocks.socialFeed.link2 = "https://www.instagram.com/reel/DdRETySxZyO/?stkn=MXRrbzBzdjQybm0zMg==";
          parsedHp.blocks.socialFeed.link3 = "https://www.instagram.com/reel/DdbcXejsuh8/?stkn=dmw2a3N1M3cyN2xo";
          parsedHp.blocks.socialFeed.link4 = "https://www.instagram.com/reel/Ddq4SgvOKL8/?stkn=NGttdjVsNHhubGE2";
          saveToStorage(STORAGE_KEYS.HOMEPAGE, parsedHp);
        }
      } catch(e) {}
    }
    localStorage.setItem('pk_migrated_social_links', 'true');
  }
"""

content = re.sub(r'  // One-time migration to force update local hing images \(ids 5,6,7,8\).*?localStorage\.setItem\(\'pk_migrated_localHing_images\', \'true\'\);\n  \}', migration_code, content, flags=re.DOTALL)


content = content.replace(
    'link1: "https://www.instagram.com/reel/DdRETySxZyO/",',
    'link1: "https://www.instagram.com/reel/DdBr1BetsqC/?stkn=MWQ0MmllaW9wZmhzeA==", '
).replace(
    'link2: "https://www.instagram.com/reel/DdbcXejsuh8/",',
    'link2: "https://www.instagram.com/reel/DdRETySxZyO/?stkn=MXRrbzBzdjQybm0zMg==", '
).replace(
    'link3: "https://www.instagram.com/reel/DdBr1BetsqC/",',
    'link3: "https://www.instagram.com/reel/DdbcXejsuh8/?stkn=dmw2a3N1M3cyN2xo", '
).replace(
    'link4: "https://www.instagram.com/reel/Ddq4SgvOKL8/"',
    'link4: "https://www.instagram.com/reel/Ddq4SgvOKL8/?stkn=NGttdjVsNHhubGE2"'
)

with open('src/services/db.js', 'w') as f:
    f.write(content)

