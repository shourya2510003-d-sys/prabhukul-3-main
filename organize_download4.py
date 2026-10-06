import os
import glob
import shutil

folder = "/Users/apple/Documents/Kalvix Nexus Dealing Projects/Prabhukul/image gallery/Download 4"
images = sorted(glob.glob(os.path.join(folder, "*.png")))

mapping = {
    'choice': [0, 5, 6, 7, 14, 16, 29, 34, 35, 40, 42],
    'prime': [1, 4, 8, 9, 18, 19, 20, 26, 28, 32, 38, 39],
    'classic': [27],
    'select': [2, 3, 10, 11, 12, 13, 15, 17, 21, 22, 23, 24, 25, 30, 31, 33, 36, 37, 41, 43]
}

dest_base = "src/assets/images/hing-download4"
os.makedirs(dest_base, exist_ok=True)

for category, indices in mapping.items():
    cat_folder = os.path.join(dest_base, category)
    os.makedirs(cat_folder, exist_ok=True)
    count = 1
    for idx in indices:
        if idx < len(images):
            shutil.copy(images[idx], os.path.join(cat_folder, f"img-{count}.png"))
            count += 1
            
print("Images organized.")
