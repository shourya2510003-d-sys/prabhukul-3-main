import os
from PIL import Image, ImageDraw, ImageFont
import glob
import math

folder = "/Users/apple/Documents/Kalvix Nexus Dealing Projects/Prabhukul/image gallery/Download 4"
images = sorted(glob.glob(os.path.join(folder, "*.png")))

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
    
    # Draw number
    draw.text((x + 10, y + 10), str(i), fill="red")

montage.save("montage.jpg")
print(f"Created montage.jpg with {len(images)} images.")
