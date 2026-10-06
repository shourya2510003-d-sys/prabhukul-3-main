with open('src/services/db.js', 'r') as f:
    content = f.read()

correct_code = """  // Force update Instagram Links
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
  }"""

content = content.replace("  // Force update Instagram Links\n  if (!localStorage.getItem('pk_migrated_social_links')) {", correct_code)

# Now remove the extra } at the end
content = content.rstrip()
if content.endswith('}'):
    content = content[:-1]

with open('src/services/db.js', 'w') as f:
    f.write(content)
