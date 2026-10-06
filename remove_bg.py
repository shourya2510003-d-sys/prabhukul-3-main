from PIL import Image

def remove_black_bg(input_path, output_path, tolerance=30):
    img = Image.open(input_path)
    img = img.convert("RGBA")
    
    datas = img.getdata()
    newData = []
    
    for item in datas:
        # Check if the pixel is close to black
        # item is (R, G, B, A)
        if item[0] < tolerance and item[1] < tolerance and item[2] < tolerance:
            # Change all black (also near-black) pixels to transparent
            newData.append((0, 0, 0, 0))
        else:
            newData.append(item)
            
    img.putdata(newData)
    img.save(output_path, "PNG")

remove_black_bg("public/assets/images/logo.png", "public/assets/images/logo_transparent.png", tolerance=20)
