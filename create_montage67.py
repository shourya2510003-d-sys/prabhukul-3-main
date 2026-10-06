import os
from PIL import Image, ImageDraw
import glob
import math

for dn in ['Download 6', 'Download 7', 'prabhukul hing goli']:
    folder = f"/Users/apple/Documents/Kalvix Nexus Dealing Projects/Prabhukul/image gallery/{dn}"
    images = sorted(glob.glob(os.path.join(folder, "*.png")))
    if not images:
        images = sorted(glob.glob(os.path.join(folder, "Download", "*.png"))) # For prabhukul hing goli
    if not images:
        continue
        
    thumb_size = 200
    cols = 8
    rows = math.ceil(len(images) / cols)

    montage = Image.new('RGB', (cols * thumb_size, rows * thumb_size), 'white')
    draw = ImageDraw.Draw(montage)

    for i, img_path in enumerate(images):
        img = Image.open(img_path)
        img.thumbnail((thumb_size, thumb_size))
        x = (i % cols) * thumb_size
        y = (i // cols) * thumb_size
        montage.paste(img, (x, y))
        draw.text((x + 10, y + 10), str(i), fill="red")

    name = dn.replace(' ', '')
    montage.save(f"montage_{name}.jpg")
    print(f"Created montage_{name}.jpg with {len(images)} images.")
