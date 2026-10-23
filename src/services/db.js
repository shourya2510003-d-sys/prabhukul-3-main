import { initFirebaseSync, pushToFirebase, getMediaAssetFromFirestore } from './firebase';
import { products as initialProducts } from '../data/catalog';
import * as initialHomeData from '../data/homeData';
import { galleryMedia } from '../data/galleryData';

const STORAGE_KEYS = {
  PRODUCTS: 'pk_products_v2',
  HOMEPAGE: 'pk_homepage',
  MEDIA: 'pk_media_v2',
  AUTH: 'pk_auth_session'
};


// ─────────────────────────────────────────────────────────────
// INDEXEDDB & STORAGE MIGRATION (Bypass 5MB Quota)
// ─────────────────────────────────────────────────────────────
export function initImageInterceptor() {
  const resolveImage = (img) => {
    const src = img.getAttribute('src');
    if (!src) return;

    if (src.startsWith('idb://')) {
      const key = src.replace('idb://', '');
      const request = indexedDB.open('PrabhukulDB', 1);
      request.onsuccess = (e) => {
        const db = e.target.result;
        if (db.objectStoreNames.contains('images')) {
          const tx = db.transaction('images', 'readonly');
          const getReq = tx.objectStore('images').get(key);
          getReq.onsuccess = () => {
            if (getReq.result) {
              img.src = getReq.result;
            }
          };
        }
      };
    } else if (src.startsWith('fbd://')) {
      const key = src.replace('fbd://', '');
      getMediaAssetFromFirestore(key).then(dataUrl => {
        if (dataUrl) {
          img.src = dataUrl;
        }
      });
    }
  };

  const observer = new MutationObserver((mutations) => {
    mutations.forEach(mutation => {
      if (mutation.type === 'attributes' && mutation.attributeName === 'src') {
        resolveImage(mutation.target);
      } else if (mutation.type === 'childList') {
        mutation.addedNodes.forEach(node => {
          if (node.tagName === 'IMG') resolveImage(node);
          if (node.querySelectorAll) {
            node.querySelectorAll('img').forEach(resolveImage);
          }
        });
      }
    });
  });
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  document.querySelectorAll('img').forEach(resolveImage);
}

export async function migrateStorageToIDB() {
  const request = indexedDB.open('PrabhukulDB', 1);
  request.onupgradeneeded = e => {
    if (!e.target.result.objectStoreNames.contains('images')) e.target.result.createObjectStore('images');
    if (!e.target.result.objectStoreNames.contains('videos')) e.target.result.createObjectStore('videos');
  };
  
  request.onsuccess = async (e) => {
    const db = e.target.result;
    
    const saveToIDB = (base64) => new Promise(resolve => {
      const key = 'img_' + Math.random().toString(36).substring(2, 10) + Date.now();
      const tx = db.transaction('images', 'readwrite');
      tx.objectStore('images').put(base64, key);
      tx.oncomplete = () => resolve('idb://' + key);
    });

    const traverseAndMigrate = async (obj) => {
      let mutated = false;
      if (Array.isArray(obj)) {
        for (let i = 0; i < obj.length; i++) {
          if (typeof obj[i] === 'string' && obj[i].startsWith('data:image/') && obj[i].length > 1000) {
            obj[i] = await saveToIDB(obj[i]);
            mutated = true;
          } else if (typeof obj[i] === 'object' && obj[i] !== null) {
            if (await traverseAndMigrate(obj[i])) mutated = true;
          }
        }
      } else if (typeof obj === 'object' && obj !== null) {
        for (const key of Object.keys(obj)) {
          if (typeof obj[key] === 'string' && obj[key].startsWith('data:image/') && obj[key].length > 1000) {
            obj[key] = await saveToIDB(obj[key]);
            mutated = true;
          } else if (typeof obj[key] === 'object' && obj[key] !== null) {
            if (await traverseAndMigrate(obj[key])) mutated = true;
          }
        }
      }
      return mutated;
    };

    const keysToMigrate = ['pk_products_v2', 'pk_media_v2', 'pk_homepage'];
    for (const key of keysToMigrate) {
      const raw = localStorage.getItem(key);
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          const changed = await traverseAndMigrate(parsed);
          if (changed) {
            localStorage.setItem(key, JSON.stringify(parsed));
          }
        } catch (err) {
          // ignore parse errors
        }
      }
    }
  };
}

// Initialize localStorage with initial data if not already set
let isInitialized = false;


export async function shrinkLocalStorageImages() {
  if (localStorage.getItem('pk_shrunk_v2')) return;
  
  const compressBase64 = (base64Str) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const MAX_SIZE = 400; // Aggressive compression
      let width = img.width;
      let height = img.height;
      if (width > height && width > MAX_SIZE) {
        height *= MAX_SIZE / width;
        width = MAX_SIZE;
      } else if (height > MAX_SIZE) {
        width *= MAX_SIZE / height;
        height = MAX_SIZE;
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.5)); // Low quality for extreme space saving
    };
    img.onerror = () => resolve(base64Str);
    img.src = base64Str;
  });

  const traverseAndShrink = async (obj) => {
    let mutated = false;
    if (Array.isArray(obj)) {
      for (let i = 0; i < obj.length; i++) {
        if (typeof obj[i] === 'string' && obj[i].startsWith('data:image/') && obj[i].length > 30000) {
          obj[i] = await compressBase64(obj[i]);
          mutated = true;
        } else if (typeof obj[i] === 'object' && obj[i] !== null) {
          if (await traverseAndShrink(obj[i])) mutated = true;
        }
      }
    } else if (typeof obj === 'object' && obj !== null) {
      for (const key of Object.keys(obj)) {
        if (typeof obj[key] === 'string' && obj[key].startsWith('data:image/') && obj[key].length > 30000) {
          obj[key] = await compressBase64(obj[key]);
          mutated = true;
        } else if (typeof obj[key] === 'object' && obj[key] !== null) {
          if (await traverseAndShrink(obj[key])) mutated = true;
        }
      }
    }
    return mutated;
  };

  const keysToCheck = ['pk_products_v2', 'pk_homepage', 'pk_media_v2'];
  for (const key of keysToCheck) {
    const raw = localStorage.getItem(key);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        const changed = await traverseAndShrink(parsed);
        if (changed) {
          // Temporarily remove to avoid quota limit while setting the new one
          localStorage.removeItem(key);
          localStorage.setItem(key, JSON.stringify(parsed));
        }
      } catch(e) {
        console.error("Shrink err", e);
      }
    }
  }
  
  localStorage.setItem('pk_shrunk_v2', 'true');
  console.log("Local storage images successfully shrunk!");
}


export function initDB() {
  if (isInitialized) return;
  isInitialized = true;
  
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem('pk_products');
      localStorage.removeItem('pk_media');
      localStorage.removeItem('pk_test');
    } catch(e) {}
    
    shrinkLocalStorageImages();
    migrateStorageToIDB();
    initImageInterceptor();
    initFirebaseSync();
  }

  let needsProductsReset = false;
  let needsHomepageReset = false;
  
  // Only reset on version change, NEVER dynamically on length
  if (localStorage.getItem('pk_data_version') !== 'v13') {
    needsProductsReset = true;
    needsHomepageReset = true;
    localStorage.setItem('pk_data_version', 'v13');
  }
  
  const currentProducts = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
  if (!currentProducts) {
    needsProductsReset = true;
  }
  
  if (needsProductsReset) {
    if (currentProducts) {
      try {
        const parsedCurrent = JSON.parse(currentProducts);
        const mergedProducts = initialProducts.map(initProd => {
          const currProd = parsedCurrent.find(p => p.id === initProd.id);
          if (currProd) {
            return {
              ...initProd,
              image: currProd.isImageManuallyEdited ? currProd.image : initProd.image,
              images: currProd.isImageManuallyEdited ? currProd.images : initProd.images,
              isImageManuallyEdited: currProd.isImageManuallyEdited
            };
          }
          return initProd;
        });
        const newManualProducts = parsedCurrent.filter(p => !initialProducts.some(ip => ip.id === p.id));
        saveToStorage(STORAGE_KEYS.PRODUCTS, [...mergedProducts, ...newManualProducts]);
      } catch(e) {
        saveToStorage(STORAGE_KEYS.PRODUCTS, initialProducts);
      }
    } else {
      saveToStorage(STORAGE_KEYS.PRODUCTS, initialProducts);
    }
  }
  
  
  // One-time migration to force update local hing images (ids 5,6,7,8)
  if (!localStorage.getItem('pk_migrated_localHing_images_v2')) {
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
    localStorage.setItem('pk_migrated_localHing_images_v2', 'true');
  }

  // Force update bestSellers video to the permanent mp4
  if (!localStorage.getItem('pk_migrated_permanent_video')) {
    const currentHp = localStorage.getItem(STORAGE_KEYS.HOMEPAGE);
    if (currentHp) {
      try {
        const parsedHp = JSON.parse(currentHp);
        if (!parsedHp.blocks) parsedHp.blocks = {};
        if (!parsedHp.blocks.bestSellers) parsedHp.blocks.bestSellers = { enabled: true, heading: 'Best Sellers' };
        parsedHp.blocks.bestSellers.videoUrl = '/assets/videos/brand-video.mp4';
        saveToStorage(STORAGE_KEYS.HOMEPAGE, parsedHp);
      } catch(e) {}
    }
    localStorage.setItem('pk_migrated_permanent_video', 'true');
  }

  // Force update Instagram Links
  if (!localStorage.getItem('pk_migrated_social_links')) {
    const currentHp = localStorage.getItem(STORAGE_KEYS.HOMEPAGE);
    if (currentHp) {
      try {
        const parsedHp = JSON.parse(currentHp);
        if (parsedHp.blocks && parsedHp.blocks.socialFeed) {
          parsedHp.blocks.socialFeed.link1 = "https://www.instagram.com/reel/DdBr1BetsqC/?stkn=MWQ0MmllaW9wZmhzeA==";
          parsedHp.blocks.socialFeed.link2 = "https://www.instagram.com/reel/DdRETySxZyO/?stkn=MXRrbzBzdjQybm0zMg==";
          parsedHp.blocks.socialFeed.link3 = "https://www.instagram.com/reel/DdbcXejsuh8/?stkn=dmw2a3N1M3cyN2xo";
          parsedHp.blocks.socialFeed.link4 = "https://www.instagram.com/reel/Ddq4SgvOKL8/?stkn=NGttdjVsNHhubGE2";
          saveToStorage(STORAGE_KEYS.HOMEPAGE, parsedHp);
        }
      } catch(e) {}
    }
    localStorage.setItem('pk_migrated_social_links', 'true');
  }

  // Force update Category Images & names to new studio packshots with All Products link
  if (!localStorage.getItem('pk_migrated_category_all_products_v2')) {
    const currentHp = localStorage.getItem(STORAGE_KEYS.HOMEPAGE);
    if (currentHp) {
      try {
        const parsedHp = JSON.parse(currentHp);
        parsedHp.categories = initialHomeData.categories || [];
        saveToStorage(STORAGE_KEYS.HOMEPAGE, parsedHp);
      } catch(e) {}
    }
    localStorage.setItem('pk_migrated_category_all_products_v2', 'true');
  }

  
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
        if (parsedCurrent.blocks) {
          finalHomepage.blocks = parsedCurrent.blocks;
        }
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

  if (!localStorage.getItem(STORAGE_KEYS.MEDIA)) {
    const defaultMedia = [
      { id: 'logo', name: 'logo.png', url: '/src/assets/images/logo.png', type: 'image/png', size: '86.77 KB', alt: 'Prabhukul Logo' },
      { id: 'super-compound-hing', name: 'super-compound-hing.png', url: '/src/assets/images/super-compound-hing.png', type: 'image/png', size: '172.22 KB', alt: 'Super Compound Hing' },
      { id: 'uploaded-tea-diamond', name: 'uploaded-tea-diamond.jpg', url: '/src/assets/images/uploaded-tea-diamond.jpg', type: 'image/jpeg', size: '108.26 KB', alt: 'Tea Diamond' },
      { id: 'ingredients-composite', name: 'ingredients-composite.png', url: '/src/assets/images/ingredients-composite.png', type: 'image/png', size: '978.02 KB', alt: 'Ingredients Composite' },
      { id: 'about-hing-1', name: 'about-hing-1.jpg', url: '/src/assets/images/about-hing-1.jpg', type: 'image/jpeg', size: '255.09 KB', alt: 'About Hing 1' },
      { id: 'about-hing-2', name: 'about-hing-2.jpg', url: '/src/assets/images/about-hing-2.jpg', type: 'image/jpeg', size: '230.14 KB', alt: 'About Hing 2' },
      { id: 'about-digestives', name: 'about-digestives.jpg', url: '/src/assets/images/about-digestives.jpg', type: 'image/jpeg', size: '161.86 KB', alt: 'About Digestives' },
      { id: 'about-tea', name: 'about-tea.jpg', url: '/src/assets/images/about-tea.jpg', type: 'image/jpeg', size: '139.45 KB', alt: 'About Tea' },
      { id: 'uploaded-hing-compound-benefits', name: 'uploaded-hing-compound-benefits.jpg', url: '/src/assets/images/uploaded-hing-compound-benefits.jpg', type: 'image/jpeg', size: '428.53 KB', alt: 'Hing Compound Benefits' }
    ];
    const combinedMedia = [...defaultMedia, ...galleryMedia];
    localStorage.setItem(STORAGE_KEYS.MEDIA, JSON.stringify(combinedMedia));
  }
}

// Helper getter & setter for generic keys
function getFromStorage(key) {
  return JSON.parse(localStorage.getItem(key));
}

function saveToStorage(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
  // Auto-sync to Firebase to prevent data loss on reload
  if (typeof window !== 'undefined') {
    if (key === 'pk_products_v2') pushToFirebase("prabhukul", "products", "items", data).catch(console.error);
    if (key === 'pk_homepage') pushToFirebase("prabhukul", "homepage", "data", data).catch(console.error);
    if (key === 'pk_media_v2') pushToFirebase("prabhukul", "media", "items", data).catch(console.error);
  }
}

// ─────────────────────────────────────────────────────────────
// PRODUCTS API
// ─────────────────────────────────────────────────────────────
export function getProducts() {
  initDB();
  return getFromStorage(STORAGE_KEYS.PRODUCTS) || [];
}

export function saveProduct(product) {
  const items = getProducts();
  if (product.id) {
    // Edit existing
    const idx = items.findIndex((p) => p.id === Number(product.id));
    if (idx !== -1) {
      items[idx] = { ...items[idx], ...product, id: Number(product.id), price: Number(product.price) };
    }
  } else {
    // Add new
    const newId = items.length > 0 ? Math.max(...items.map(p => p.id)) + 1 : 1;
    items.push({ ...product, id: newId, price: Number(product.price) });
  }
  saveToStorage(STORAGE_KEYS.PRODUCTS, items);
  return items;
}

export function deleteProduct(id) {
  const items = getProducts();
  const updated = items.filter((p) => p.id !== Number(id));
  saveToStorage(STORAGE_KEYS.PRODUCTS, updated);
  return updated;
}

// ─────────────────────────────────────────────────────────────
// HOMEPAGE BLOCK & CONTENT DATA API (With Draft & Publish Support)
// ─────────────────────────────────────────────────────────────
const HOMEPAGE_DRAFT_KEY = 'pk_homepage_draft';

function isDraftModeRequested(previewDraft = false) {
  if (previewDraft) return true;
  if (typeof window !== 'undefined' && window.location) {
    return window.location.search.includes('preview=draft');
  }
  return false;
}

export function getHomeData(previewDraft = false) {
  initDB();
  if (isDraftModeRequested(previewDraft)) {
    const draft = getFromStorage(HOMEPAGE_DRAFT_KEY);
    if (draft && Object.keys(draft).length > 0) return draft;
  }
  return getFromStorage(STORAGE_KEYS.HOMEPAGE) || {};
}

export function getHomeDraftData() {
  initDB();
  const draft = getFromStorage(HOMEPAGE_DRAFT_KEY);
  if (draft && Object.keys(draft).length > 0) return draft;
  return getFromStorage(STORAGE_KEYS.HOMEPAGE) || {};
}

export function saveHomeDraftData(draftData) {
  saveToStorage(HOMEPAGE_DRAFT_KEY, draftData);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('pk_draft_updated', { detail: draftData }));
  }
}

export function hasHomeDraft() {
  const draft = getFromStorage(HOMEPAGE_DRAFT_KEY);
  return !!(draft && Object.keys(draft).length > 0);
}

export function discardHomeDraft() {
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(HOMEPAGE_DRAFT_KEY);
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('pk_draft_updated', { detail: null }));
  }
}

export function publishHomeDraft() {
  const draft = getHomeDraftData();
  saveHomeData(draft);
  discardHomeDraft();
  return draft;
}

export function saveHomeData(data) {
  saveToStorage(STORAGE_KEYS.HOMEPAGE, data);
}

// Sub-getters & setters for blocks
export function getBlocks(previewDraft = false) {
  const blocks = getHomeData(previewDraft).blocks || {};
  
  // Inject missing socialFeed if it doesn't exist
  if (!blocks.socialFeed) {
    blocks.socialFeed = { 
      enabled: true, 
      heading: "As Seen on Social", 
      video1: "", video2: "", video3: "", video4: "",
      link1: "https://www.instagram.com/reel/DdBr1BetsqC/?stkn=MWQ0MmllaW9wZmhzeA==", 
      link2: "https://www.instagram.com/reel/DdRETySxZyO/?stkn=MXRrbzBzdjQybm0zMg==", 
      link3: "https://www.instagram.com/reel/DdbcXejsuh8/?stkn=dmw2a3N1M3cyN2xo", 
      link4: "https://www.instagram.com/reel/Ddq4SgvOKL8/?stkn=NGttdjVsNHhubGE2"
    };
  }

  // Define default order
  const defaultOrder = [
    'hero', 'trustStatsStrip', 'shopByCategory', 'popularHings', 'bestSellers', 
    'brandStory', 'whyChoose', 'productReviews', 'hingBenefits', 'ingredientsQuality',
    'manufacturingProcess', 'testimonials', 'certifications',
    'socialFeed', 'faqs', 'blogs', 'finalCTA', 'contactPreview', 'newsletter'
  ];
  
  if (!blocks.popularHings) blocks.popularHings = { enabled: true };
  if (!blocks.productReviews) blocks.productReviews = { enabled: true };
  if (!blocks.finalCTA) blocks.finalCTA = { enabled: true };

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
  
  return blocks;
}

export function saveBlocks(blocks) {
  const data = getHomeData();
  data.blocks = blocks;
  saveHomeData(data);
}

// Sub-getters & setters for categories
export function getCategories() {
  return getHomeData().categories || [];
}

export function saveCategories(categories) {
  const data = getHomeData();
  data.categories = categories;
  saveHomeData(data);
}

// Sub-getters & setters for best seller IDs
export function getBestSellerIds() {
  return getHomeData().bestSellerIds || [];
}

export function saveBestSellerIds(ids) {
  const data = getHomeData();
  data.bestSellerIds = ids;
  saveHomeData(data);
}

// Sub-getters & setters for blogs
export function getBlogs() {
  return getHomeData().blogs || [];
}

export function saveBlogs(blogs) {
  const data = getHomeData();
  data.blogs = blogs;
  saveHomeData(data);
}

// Sub-getters & setters for FAQs
export function getFAQs() {
  return getHomeData().faqs || [];
}

export function saveFAQs(faqs) {
  const data = getHomeData();
  data.faqs = faqs;
  saveHomeData(data);
}

// Sub-getters & setters for Testimonials
export function getTestimonials() {
  return getHomeData().testimonials || [];
}

export function saveTestimonials(testimonials) {
  const data = getHomeData();
  data.testimonials = testimonials;
  saveHomeData(data);
}

// Sub-getters & setters for Contact Info
export function getContactInfo() {
  return getHomeData().contactInfo || {};
}

export function saveContactInfo(info) {
  const data = getHomeData();
  data.contactInfo = info;
  saveHomeData(data);
}

// Sub-getters & setters for Footer Settings
export function getFooterSettings() {
  return getHomeData().footerData || {};
}

export function saveFooterSettings(footerData) {
  const data = getHomeData();
  data.footerData = footerData;
  saveHomeData(data);
}

// Sub-getters & setters for About Content
export function getAboutContent() {
  return getHomeData().aboutContent || {};
}

export function saveAboutContent(content) {
  const data = getHomeData();
  data.aboutContent = content;
  saveHomeData(data);
}

// ─────────────────────────────────────────────────────────────
// MEDIA LIBRARY API
// ─────────────────────────────────────────────────────────────
export function getMedia() {
  initDB();
  return getFromStorage(STORAGE_KEYS.MEDIA) || [];
}

export function uploadMedia(file) {
  const items = getMedia();
  const newMedia = {
    id: 'media_' + Date.now(),
    name: file.name,
    url: file.url, // Base64 encoded or direct object url
    type: file.type,
    size: file.size,
    alt: file.alt || file.name
  };
  items.push(newMedia);
  saveToStorage(STORAGE_KEYS.MEDIA, items);
  return items;
}

export function renameMedia(id, newName, newAlt) {
  const items = getMedia();
  const idx = items.findIndex((m) => m.id === id);
  if (idx !== -1) {
    items[idx].name = newName;
    items[idx].alt = newAlt || items[idx].alt;
    saveToStorage(STORAGE_KEYS.MEDIA, items);
  }
  return items;
}

export function deleteMedia(id) {
  const items = getMedia();
  const updated = items.filter((m) => m.id !== id);
  saveToStorage(STORAGE_KEYS.MEDIA, updated);
  return updated;
}

// ─────────────────────────────────────────────────────────────
// AUTHENTICATION & SESSION MANAGEMENT API
// ─────────────────────────────────────────────────────────────
const SESSION_TIMEOUT_MS = 10 * 60 * 1000; // 10 Minutes Inactivity Logout

export function checkAuth() {
  if (typeof window === 'undefined') return false;
  
  // Clean legacy persistent auth key so closing browser forces relogin
  if (localStorage.getItem(STORAGE_KEYS.AUTH)) {
    localStorage.removeItem(STORAGE_KEYS.AUTH);
  }

  const session = sessionStorage.getItem(STORAGE_KEYS.AUTH);
  if (!session) return false;

  const lastActivity = parseInt(sessionStorage.getItem('pk_admin_last_activity') || '0', 10);
  const now = Date.now();

  // If inactive for more than 10 minutes, automatically log out
  if (!lastActivity || now - lastActivity > SESSION_TIMEOUT_MS) {
    logout();
    return false;
  }

  // Update activity timestamp
  sessionStorage.setItem('pk_admin_last_activity', now.toString());
  return true;
}

export function updateAdminActivity() {
  if (typeof window !== 'undefined' && sessionStorage.getItem(STORAGE_KEYS.AUTH)) {
    sessionStorage.setItem('pk_admin_last_activity', Date.now().toString());
  }
}

export function login(username, password) {
  const config = getHomeData().settings || { adminUsername: 'admin', adminPassword: 'prabhukul1985' };
  if (username === config.adminUsername && password === config.adminPassword) {
    // Stored in sessionStorage so browser/tab close automatically clears session!
    sessionStorage.setItem(STORAGE_KEYS.AUTH, 'true');
    sessionStorage.setItem('pk_admin_last_activity', Date.now().toString());
    localStorage.removeItem(STORAGE_KEYS.AUTH); // Ensure not persisted
    return true;
  }
  return false;
}

export function logout() {
  if (typeof window !== 'undefined') {
    sessionStorage.removeItem(STORAGE_KEYS.AUTH);
    sessionStorage.removeItem('pk_admin_last_activity');
    localStorage.removeItem(STORAGE_KEYS.AUTH);
  }
}

export function getAdminSettings() {
  const data = getHomeData();
  return (
    data.settings || {
      adminUsername: 'admin',
      adminPassword: 'prabhukul1985',
      siteTitle: 'Prabhukul – Indian Heritage Food Brand',
      adminAlertPhone: '919876543210'
    }
  );
}

export function saveAdminSettings(settings) {
  const data = getHomeData();
  data.settings = settings;
  saveHomeData(data);
}


if (typeof window !== 'undefined') {
  window.addEventListener('pk_force_sync', async () => {
    console.log("Forcing manual sync to Firebase...");
    try {
      const p = localStorage.getItem('pk_products_v2');
      if (p) await pushToFirebase("prabhukul", "products", "items", JSON.parse(p));
      
      const h = localStorage.getItem('pk_homepage');
      if (h) await pushToFirebase("prabhukul", "homepage", "data", JSON.parse(h));
      
      const m = localStorage.getItem('pk_media_v2');
      if (m) await pushToFirebase("prabhukul", "media", "items", JSON.parse(m));
      
      console.log("Manual sync completed!");
      alert("Manual Sync to Firebase Completed Successfully!");
    } catch(err) {
      console.error("Force sync failed", err);
      alert("Force sync failed: " + err.message);
    }
  });
}
