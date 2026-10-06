import re
with open('src/services/db.js', 'r') as f:
    content = f.read()

migration_code = """
  // One-time migration to force update local hing images (ids 5,6,7,8)
  if (!localStorage.getItem('pk_migrated_localHing_images')) {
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
    localStorage.setItem('pk_migrated_localHing_images', 'true');
  }
  
  if (!localStorage.getItem(STORAGE_KEYS.HOMEPAGE) || needsHomepageReset) {
"""

content = content.replace("if (!localStorage.getItem(STORAGE_KEYS.HOMEPAGE) || needsHomepageReset) {", migration_code)

with open('src/services/db.js', 'w') as f:
    f.write(content)


with open('src/components/common/GlobalAudioPlayer.jsx', 'r') as f:
    audio_content = f.read()

audio_content = audio_content.replace(
    "const [isMuted, setIsMuted] = useState(true);",
    "const [isMuted, setIsMuted] = useState(false);"
)

audio_content = audio_content.replace(
    "const savedState = localStorage.getItem('pk_global_audio_unmuted');\n    if (savedState === 'true') {\n      setIsMuted(false);\n    }",
    "const savedState = localStorage.getItem('pk_global_audio_unmuted');\n    if (savedState === 'false') {\n      setIsMuted(true);\n    } else {\n      setIsMuted(false);\n    }"
)

with open('src/components/common/GlobalAudioPlayer.jsx', 'w') as f:
    f.write(audio_content)

