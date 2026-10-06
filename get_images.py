import os
import glob
import shutil

folder = "/Users/apple/Documents/Kalvix Nexus Dealing Projects/Prabhukul/image gallery/Download 4"
images = sorted(glob.glob(os.path.join(folder, "*.png")))

print("Image 10:", os.path.basename(images[10]))
print("Image 13:", os.path.basename(images[13]))
print("Image 17:", os.path.basename(images[17]))
print("Image 27:", os.path.basename(images[27]))
print("Image 33:", os.path.basename(images[33]))
print("Image 36:", os.path.basename(images[36]))
