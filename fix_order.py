with open('src/services/db.js', 'r') as f:
    content = f.read()

content = content.replace(
    "'manufacturingProcess', 'testimonials', 'certifications',\\n    'faqs', 'blogs', 'finalCTA', 'contactPreview', 'socialFeed', 'newsletter'",
    "'manufacturingProcess', 'testimonials', 'certifications',\\n    'socialFeed', 'faqs', 'blogs', 'finalCTA', 'contactPreview', 'newsletter'"
)

with open('src/services/db.js', 'w') as f:
    f.write(content)
