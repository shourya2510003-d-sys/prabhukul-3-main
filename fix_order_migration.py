with open('src/services/db.js', 'r') as f:
    content = f.read()

migration_code = """
  if (!blocks.layoutOrder) {
    blocks.layoutOrder = defaultOrder;
  } else {
    // Add any missing items to layoutOrder
    defaultOrder.forEach(key => {
      if (!blocks.layoutOrder.includes(key)) {
        blocks.layoutOrder.push(key);
      }
    });
    // One-time migration: force socialFeed immediately after certifications
    if (!localStorage.getItem('pk_migrated_socialFeed')) {
      const idxCert = blocks.layoutOrder.indexOf('certifications');
      const idxSoc = blocks.layoutOrder.indexOf('socialFeed');
      if (idxCert !== -1 && idxSoc !== -1) {
        blocks.layoutOrder.splice(idxSoc, 1);
        const newIdxCert = blocks.layoutOrder.indexOf('certifications');
        blocks.layoutOrder.splice(newIdxCert + 1, 0, 'socialFeed');
      }
      localStorage.setItem('pk_migrated_socialFeed', 'true');
    }
  }
"""

content = content.replace("""
  if (!blocks.layoutOrder) {
    blocks.layoutOrder = defaultOrder;
  } else {
    // Add any missing items to layoutOrder
    defaultOrder.forEach(key => {
      if (!blocks.layoutOrder.includes(key)) {
        blocks.layoutOrder.push(key);
      }
    });
  }
""", migration_code)

with open('src/services/db.js', 'w') as f:
    f.write(content)
