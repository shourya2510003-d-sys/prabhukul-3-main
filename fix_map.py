import re
with open('src/components/sections/ContactPreview.jsx', 'r') as f:
    content = f.read()

new_map = """          {/* Map preview */}
          <div className="border border-[#D4A64A]/30 overflow-hidden bg-white shadow-xl">
            <div className="aspect-video relative w-full h-full">
              <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d113426.69747353982!2d77.96229472620712!3d27.595907409241946!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3974a78cc3ec1623%3A0x6e6955a909673a0e!2sHathras%2C%20Uttar%20Pradesh!5e0!3m2!1sen!2sin!4v1709210000000!5m2!1sen!2sin" 
                className="absolute inset-0 w-full h-full border-0" 
                allowFullScreen="" 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade">
              </iframe>
            </div>
          </div>"""

content = re.sub(r'          \{\/\* Map preview \*\/\}.*?<\/div>\n          <\/div>', new_map, content, flags=re.DOTALL)

with open('src/components/sections/ContactPreview.jsx', 'w') as f:
    f.write(content)
