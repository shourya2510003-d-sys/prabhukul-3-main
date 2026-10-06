import superCompoundHing from '../assets/images/super-compound-hing.png';
import classicBox from '../assets/images/hero-pink-box.png';
import idealBox from '../assets/images/hero-powder-bowl.png';
import selectGoli from '../assets/images/super-compound-hing.png';
import teaDiamond from '../assets/images/uploaded-tea-diamond.jpg';
import teaPremium from '../assets/images/uploaded-tea-premium.jpg';

import teaPremium1 from '../assets/images/tea-premium-1.png';
import teaPremium2 from '../assets/images/tea-premium-2.png';
import teaPremium3 from '../assets/images/tea-premium-3.png';
import teaDiamond1 from '../assets/images/tea-diamond-1.png';
import teaDiamond2 from '../assets/images/tea-diamond-2.png';
import teaDiamond3 from '../assets/images/tea-diamond-3.png';
import teaDiamond4 from '../assets/images/tea-diamond-4.png';
import teaDiamond5 from '../assets/images/tea-diamond-5.png';

import digestivesImg from '../assets/images/uploaded-digestives.jpg';

export const products = [
  // PREMIUM HING GOLI (PELLETS)
  { id: 1, title: 'Premium Hing Goli (Pellets) 10 GM', price: 20, originalPrice: 20, category: 'Hing', description: 'Authentic hing goli.', rating: 4.8, image: hingGoli1, images: [hingGoli1, hingGoli2, hingGoli3, hingGoli4, hingGoli5, hingGoli6, hingGoli7, hingGoli8, hingGoli9, hingGoli10] },
  { id: 2, title: 'Premium Hing Goli (Pellets) 20 GM', price: 35, originalPrice: 35, category: 'Hing', description: 'Authentic hing goli.', rating: 4.8, image: hingGoli1, images: [hingGoli1, hingGoli2, hingGoli3, hingGoli4, hingGoli5, hingGoli6, hingGoli7, hingGoli8, hingGoli9, hingGoli10] },
  { id: 3, title: 'Premium Hing Goli (Pellets) 50 GM', price: 85, originalPrice: 85, category: 'Hing', description: 'Authentic hing goli.', rating: 4.8, image: hingGoli1, images: [hingGoli1, hingGoli2, hingGoli3, hingGoli4, hingGoli5, hingGoli6, hingGoli7, hingGoli8, hingGoli9, hingGoli10] },
  { id: 4, title: 'Premium Hing Goli (Pellets) 100 GM', price: 165, originalPrice: 165, category: 'Hing', description: 'Authentic hing goli.', rating: 4.8, image: hingGoli1, images: [hingGoli1, hingGoli2, hingGoli3, hingGoli4, hingGoli5, hingGoli6, hingGoli7, hingGoli8, hingGoli9, hingGoli10] },

  // LOCAL HING (GRANULAR / POWDER)
  { id: 5, title: 'Local Hing (Granular / Powder) 5 GM', price: 10, originalPrice: 10, category: 'Hing', description: 'Local hing powder.', rating: 4.5, image: idealBox },
  { id: 6, title: 'Local Hing (Granular / Powder) 10 GM', price: 20, originalPrice: 20, category: 'Hing', description: 'Local hing powder.', rating: 4.5, image: idealBox },
  { id: 7, title: 'Local Hing (Granular / Powder) 25 GM', price: 45, originalPrice: 45, category: 'Hing', description: 'Local hing powder.', rating: 4.5, image: idealBox },
  { id: 8, title: 'Local Hing (Granular / Powder) 50 GM', price: 85, originalPrice: 85, category: 'Hing', description: 'Local hing powder.', rating: 4.5, image: idealBox },

  // SELECT HING (GRANULAR / POWDER)
  { id: 9, title: 'Select Hing (Granular / Powder) 25 GM', price: 120, originalPrice: 120, category: 'Hing', description: 'Select premium hing.', rating: 4.9, image: hingSelect1, images: [hingSelect1, hingSelect2, hingSelect3, hingSelect4, hingSelect5, hingSelect6, hingSelect7, hingSelect8, hingSelect9, hingSelect10, hingSelect11, hingSelect12, hingSelect13, hingSelect14, hingSelect15, hingSelect16, hingSelect17, hingSelect18, hingSelect19, hingSelect20] },
  { id: 10, title: 'Select Hing (Granular / Powder) 50 GM', price: 230, originalPrice: 230, category: 'Hing', description: 'Select premium hing.', rating: 4.9, image: hingSelect1, images: [hingSelect1, hingSelect2, hingSelect3, hingSelect4, hingSelect5, hingSelect6, hingSelect7, hingSelect8, hingSelect9, hingSelect10, hingSelect11, hingSelect12, hingSelect13, hingSelect14, hingSelect15, hingSelect16, hingSelect17, hingSelect18, hingSelect19, hingSelect20] },
  { id: 11, title: 'Select Hing (Granular / Powder) 100 GM', price: 430, originalPrice: 430, category: 'Hing', description: 'Select premium hing.', rating: 4.9, image: hingSelect1, images: [hingSelect1, hingSelect2, hingSelect3, hingSelect4, hingSelect5, hingSelect6, hingSelect7, hingSelect8, hingSelect9, hingSelect10, hingSelect11, hingSelect12, hingSelect13, hingSelect14, hingSelect15, hingSelect16, hingSelect17, hingSelect18, hingSelect19, hingSelect20] },

  // COMPOUND HING POWDER
  { id: 12, title: 'Compound Hing Powder 10 GM', price: 35, originalPrice: 35, category: 'Hing', description: 'Compound hing powder.', rating: 4.7, image: hingSpecial1, images: [hingSpecial1, hingSpecial2, hingSpecial3, hingSpecial4, hingSpecial5, hingSpecial6, hingSpecial7, hingSpecial8, hingSpecial9, hingSpecial10, hingSpecial11, hingSpecial12, hingSpecial13, hingSpecial14, hingSpecial15, hingSpecial16, hingSpecial17, hingSpecial18, hingSpecial19, hingSpecial20, hingSpecial21, hingSpecial22] },
  { id: 13, title: 'Compound Hing Powder 25 GM', price: 85, originalPrice: 85, category: 'Hing', description: 'Compound hing powder.', rating: 4.7, image: hingSpecial1, images: [hingSpecial1, hingSpecial2, hingSpecial3, hingSpecial4, hingSpecial5, hingSpecial6, hingSpecial7, hingSpecial8, hingSpecial9, hingSpecial10, hingSpecial11, hingSpecial12, hingSpecial13, hingSpecial14, hingSpecial15, hingSpecial16, hingSpecial17, hingSpecial18, hingSpecial19, hingSpecial20, hingSpecial21, hingSpecial22] },

  // SUPER COMPOUND HING POWDER
  { id: 14, title: 'Super Compound Hing Powder 10 GM', price: 72, originalPrice: 72, category: 'Hing', description: 'Super compound hing.', rating: 4.9, image: superCompoundHing },

  // SPECIAL COMPOUND HING POWDER
  { id: 15, title: 'Special Compound Hing Powder 10 GM', price: 152, originalPrice: 152, category: 'Hing', description: 'Special compound hing.', rating: 5.0, image: hingSpecial1, images: [hingSpecial1, hingSpecial2, hingSpecial3, hingSpecial4, hingSpecial5, hingSpecial6, hingSpecial7, hingSpecial8, hingSpecial9, hingSpecial10, hingSpecial11, hingSpecial12, hingSpecial13, hingSpecial14, hingSpecial15, hingSpecial16, hingSpecial17, hingSpecial18, hingSpecial19, hingSpecial20, hingSpecial21, hingSpecial22] },
  { id: 16, title: 'Special Compound Hing Powder 25 GM', price: 370, originalPrice: 370, category: 'Hing', description: 'Special compound hing.', rating: 5.0, image: hingSpecial1, images: [hingSpecial1, hingSpecial2, hingSpecial3, hingSpecial4, hingSpecial5, hingSpecial6, hingSpecial7, hingSpecial8, hingSpecial9, hingSpecial10, hingSpecial11, hingSpecial12, hingSpecial13, hingSpecial14, hingSpecial15, hingSpecial16, hingSpecial17, hingSpecial18, hingSpecial19, hingSpecial20, hingSpecial21, hingSpecial22] },

  // PURE HING DANA
  { id: 17, title: 'Pure Hing Dana 1 GM', price: 40, originalPrice: 40, category: 'Hing Dana', description: 'Pure hing dana crystals.', rating: 5.0, image: hingDana1, images: [hingDana1, hingDana2, hingDana3, hingDana4, hingDana5, hingDana6, hingDana7, hingDana8, hingDana9, hingDana10, hingDana11, hingDana12] },
  { id: 18, title: 'Pure Hing Dana 2 GM', price: 80, originalPrice: 80, category: 'Hing Dana', description: 'Pure hing dana crystals.', rating: 5.0, image: hingDana1, images: [hingDana1, hingDana2, hingDana3, hingDana4, hingDana5, hingDana6, hingDana7, hingDana8, hingDana9, hingDana10, hingDana11, hingDana12] },
  { id: 19, title: 'Pure Hing Dana 5 GM', price: 200, originalPrice: 200, category: 'Hing Dana', description: 'Pure hing dana crystals.', rating: 5.0, image: hingDana1, images: [hingDana1, hingDana2, hingDana3, hingDana4, hingDana5, hingDana6, hingDana7, hingDana8, hingDana9, hingDana10, hingDana11, hingDana12] },
  { id: 20, title: 'Pure Hing Dana 10 GM', price: 400, originalPrice: 400, category: 'Hing Dana', description: 'Pure hing dana crystals.', rating: 5.0, image: hingDana1, images: [hingDana1, hingDana2, hingDana3, hingDana4, hingDana5, hingDana6, hingDana7, hingDana8, hingDana9, hingDana10, hingDana11, hingDana12] },

  // PRABHUKUL SPECIAL PRODUCTS (Digestives)
  { id: 21, title: 'Amla Candy 100 GM', price: 100, originalPrice: 100, category: 'Digestive', description: 'Healthy and tasty amla candy.', rating: 4.6, image: amlaCandy1, images: [amlaCandy1, amlaCandy2, amlaCandy3] },
  { id: 22, title: 'Masala Aam Papad 100 GM', price: 100, originalPrice: 100, category: 'Digestive', description: 'Tangy masala aam papad.', rating: 4.7, image: aamPapad1, images: [aamPapad1, aamPapad2, aamPapad3, aamPapad4, aamPapad5, aamPapad6] },
  { id: 23, title: 'Premium Hing Peda 100 GM', price: 100, originalPrice: 100, category: 'Digestive', description: 'Digestive hing peda.', rating: 4.8, image: hingPeda1, images: [hingPeda1, hingPeda2, hingPeda3, hingPeda4, hingPeda5, hingPeda6] },
  { id: 24, title: 'Special Pudina Wati 100 GM', price: 100, originalPrice: 100, category: 'Digestive', description: 'Refreshing pudina wati.', rating: 4.7, image: pudinaWati1, images: [pudinaWati1, pudinaWati2, pudinaWati3, pudinaWati4] },
  { id: 25, title: 'Special Candy 100 GM', price: 100, originalPrice: 100, category: 'Digestive', description: 'Special assorted candy.', rating: 4.5, image: candy1, images: [candy1, candy2, candy3] },
  { id: 26, title: 'Special Pathar Hajam Churan 100 GM', price: 200, originalPrice: 200, category: 'Digestive', description: 'Digestive churan for quick relief.', rating: 4.9, image: patharHajam1, images: [patharHajam1, patharHajam2, patharHajam3, patharHajam4] },
  { id: 27, title: 'Premium Anardana 100 GM', price: 100, originalPrice: 100, category: 'Digestive', description: 'Tangy premium anardana.', rating: 4.8, image: anardana1, images: [anardana1, anardana2, anardana3, anardana4, anardana5] },
  { id: 28, title: 'Mouth Freshner 100 GM', price: 100, originalPrice: 100, category: 'Digestive', description: 'Refreshing mouth freshener.', rating: 4.6, image: digestivesImg },
  { id: 29, title: 'Jeera Wati 100 GM', price: 100, originalPrice: 100, category: 'Digestive', description: 'Digestive jeera wati.', rating: 4.7, image: digestivesImg },
  { id: 30, title: 'Shodhit Harad 100 GM', price: 100, originalPrice: 100, category: 'Digestive', description: 'Healthy shodhit harad.', rating: 4.8, image: digestivesImg },

  // PRABHUKUL TEA
  { id: 31, title: 'Premium Tea 250 GM', price: 110, originalPrice: 110, category: 'Tea', description: 'Premium quality tea leaves.', rating: 4.8, image: teaPremium1, images: [teaPremium1, teaPremium2, teaPremium3] },
  { id: 32, title: 'Diamond Tea 250 GM', price: 120, originalPrice: 120, category: 'Tea', description: 'Premium Diamond tea leaves.', rating: 4.9, image: teaDiamond1, images: [teaDiamond4, teaDiamond1, teaDiamond2, teaDiamond3, teaDiamond5] }
];
