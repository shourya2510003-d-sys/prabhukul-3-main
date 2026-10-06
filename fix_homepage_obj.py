import re

with open('src/services/db.js', 'r') as f:
    content = f.read()

replacement = """
  if (!localStorage.getItem(STORAGE_KEYS.HOMEPAGE) || needsHomepageReset) {
    let finalHomepage = {
      categories: initialHomeData.categories || [],
      bestSellerIds: initialHomeData.bestSellerIds || [],
      promoBanners: initialHomeData.promoBanners || [],
      brandStory: initialHomeData.brandStory || {},
      whyChoose: initialHomeData.whyChoose || [],
      hingBenefits: initialHomeData.hingBenefits || [],
      qualityPoints: initialHomeData.qualityPoints || [],
      processSteps: initialHomeData.processSteps || [],
      testimonials: initialHomeData.testimonials || [],
      certifications: initialHomeData.certifications || [],
      faqs: initialHomeData.faqs || [],
      blogs: initialHomeData.blogs || [],
      contactInfo: initialHomeData.contactInfo || {},
      newsletterContent: initialHomeData.newsletterContent || {},
      finalCTA: initialHomeData.finalCTA || {},
      footerData: initialHomeData.footerData || {},
      aboutContent: {
        heroTitle: "About Prabhukul",
        heroSubtitle: "Rooted in Hathras, Uttar Pradesh — Dedicated to Culinary Purity & Legacy.",
        stats: [
          { value: "35+", label: "Years Experience" },
          { value: "100%", label: "Pure & Authentic" },
          { value: "50k+", label: "Happy Customers" }
        ],
        storyText: "Founded in 1985 in Hathras, Prabhukul started with a simple vision: to bring the most authentic and unadulterated spices to Indian kitchens. Hathras, known historically as the heart of India's Hing (Asafoetida) trade, provides us with the perfect environment and generational expertise to process this sacred spice.",
        missionTitle: "Our Mission",
        missionText: "To preserve the rich culinary heritage of India by delivering premium quality Hing, Digestives, and Tea that enhance every meal and promote well-being.",
        visionTitle: "Our Vision",
        visionText: "To be the most trusted household name globally for pure Indian spices, blending traditional processing with modern safety standards."
      },
      hero: {
        title: "Pure Taste, Timeless Tradition",
        subtitle: "Experience premium and authentic asafoetida and spices from Prabhukul — rooted in Hathras, trusted across India.",
        ctaText: "SHOP NOW",
        ctaLink: "/shop",
        secondaryCtaText: "OUR STORY",
        secondaryCtaLink: "/about",
        image: initialHomeData.popHing1 || '/assets/images/hero-pink-box.png',
        features: [
          { icon: "ShieldCheck", text: "Premium Quality" },
          { icon: "Leaf", text: "100% Pure Ingredients" },
          { icon: "Truck", text: "Fast India Delivery" }
        ],
        backgroundVideo: "",
        backgroundVideoMobile: "",
        mobileImage: "",
        isImageManuallyEdited: false
      },
      settings: {
        adminUsername: 'admin',
        adminPassword: 'prabhukul1985',
        currency: '₹',
        shippingFee: 50,
        freeShippingThreshold: 500,
        enableRazorpay: false,
        razorpayKey: '',
        enableWhatsAppOrders: true,
        whatsappNumber: '+919999999999',
        themeColor: '#3E0F12',
        siteName: 'Prabhukul'
      },
      sectionVisibility: {
        hero: { enabled: true, heading: "", subtitle: "" },
        categories: { enabled: true, heading: "Shop by Category", subtitle: "Explore our range" },
        bestSellers: { enabled: true, heading: "Our Best Sellers", subtitle: "Most loved products" },
        promoBanners: { enabled: true, heading: "Special Offers", subtitle: "Grab them before they're gone" },
        brandStory: { enabled: true, heading: "The Prabhukul Story", subtitle: "Our Heritage" },
        whyChoose: { enabled: true, heading: "Why Choose Prabhukul", subtitle: "Our Promise" },
        hingBenefits: { enabled: true, heading: "Health Benefits", subtitle: "Why consume Hing?" },
        qualityPoints: { enabled: true, heading: "Our Quality Process", subtitle: "From sourcing to packaging" },
        processSteps: { enabled: true, heading: "How It's Made", subtitle: "The Journey" },
        certifications: { enabled: true, heading: "Certifications & Trust", subtitle: "Quality Assured" },
        testimonials: { enabled: true, heading: "What Our Customers Say", subtitle: "Real Reviews" },
        blogs: { enabled: true, heading: "Latest Articles & Recipes", subtitle: "Read & Learn" },
        faqs: { enabled: true, heading: "Frequently Asked Questions", subtitle: "Clear your doubts" },
        finalCTA: { enabled: true, heading: "Ready to Taste the Difference?", subtitle: "Order Now" },
        contactPreview: { enabled: true, heading: "Contact Us", subtitle: "Reach Out" },
        newsletter: { enabled: true, heading: "Stay Connected with Prabhukul", subtitle: "Stay in the Loop" },
        footer: { enabled: true }
      }
    };
    const currentHomepage = localStorage.getItem(STORAGE_KEYS.HOMEPAGE);
    
    if (currentHomepage) {
      try {
        const parsedCurrent = JSON.parse(currentHomepage);
        // Preserve video background
        if (parsedCurrent.hero && parsedCurrent.hero.backgroundVideo) {
          finalHomepage.hero.backgroundVideo = parsedCurrent.hero.backgroundVideo;
        }
        if (parsedCurrent.hero && parsedCurrent.hero.backgroundVideoMobile) {
          finalHomepage.hero.backgroundVideoMobile = parsedCurrent.hero.backgroundVideoMobile;
        }
        // Preserve manual images
        if (parsedCurrent.hero && parsedCurrent.hero.isImageManuallyEdited) {
          finalHomepage.hero.image = parsedCurrent.hero.image;
          finalHomepage.hero.isImageManuallyEdited = true;
        }
        if (parsedCurrent.hero && parsedCurrent.hero.mobileImage) {
          finalHomepage.hero.mobileImage = parsedCurrent.hero.mobileImage;
        }
      } catch(e) {}
    }
    
    saveToStorage(STORAGE_KEYS.HOMEPAGE, finalHomepage);
  }
"""

content = re.sub(
    r"if \(\!localStorage\.getItem\(STORAGE_KEYS\.HOMEPAGE\) \|\| needsHomepageReset\) \{.*?saveToStorage\(STORAGE_KEYS\.HOMEPAGE, finalHomepage\);\n  \}",
    replacement.strip(),
    content,
    flags=re.DOTALL
)

with open('src/services/db.js', 'w') as f:
    f.write(content)
