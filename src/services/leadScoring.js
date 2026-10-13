export function calculateLeadScoreAndPriority(category, data) {
  let score = 0;
  let reasons = [];

  // 1. Timeline check (Standard across business forms)
  const timeline = data.timeline || data.purchaseTimeline || data.launchTimeline || '';
  if (timeline.includes('Immediately') || timeline.includes('7 days')) {
    score += 25;
    reasons.push('Immediate or 7-day requirement');
  } else if (timeline.includes('30 days')) {
    score += 15;
    reasons.push('30-day timeline');
  } else if (timeline.includes('1–3 months')) {
    score += 10;
  } else if (timeline.includes('exploring')) {
    score += 5;
  }

  // 2. Category-specific scoring criteria
  switch (category) {
    case 'HOME_PARTNER': {
      if (data.priorSelling === 'Yes') {
        score += 20;
        reasons.push('Prior selling experience');
      }
      if (['51–100', '100+'].includes(data.reachableNetwork)) {
        score += 25;
        reasons.push('Strong customer network (50+)');
      } else if (data.reachableNetwork === '20–50') {
        score += 15;
      }
      if (['6–10 hours', '10+ hours'].includes(data.timeWeekly)) {
        score += 20;
        reasons.push('High weekly time commitment');
      } else if (data.timeWeekly === '3–5 hours') {
        score += 10;
      }
      if (data.preferredModel === 'Buy approved stock and resell') {
        score += 10;
        reasons.push('Ready to stock products');
      }
      break;
    }

    case 'RETAILER': {
      if (data.sellsHingNow === 'Yes') {
        score += 25;
        reasons.push('Already retailing Hing');
      }
      if (['₹10–25k', 'Above ₹25k'].includes(data.expectedFirstOrder)) {
        score += 25;
        reasons.push('High first order potential');
      } else if (data.expectedFirstOrder === '₹5–10k') {
        score += 15;
      }
      if (data.gstStatus === 'Registered') {
        score += 15;
        reasons.push('GST Registered firm');
      }
      if (['Supermarket / Mart', 'Spices Specialist'].includes(data.shopType)) {
        score += 10;
      }
      break;
    }

    case 'HORECA': {
      if (['21–50 kg', 'Above 50 kg'].includes(data.monthlyHingRequirement)) {
        score += 35;
        reasons.push('Bulk commercial consumer (20kg+)');
      } else if (data.monthlyHingRequirement === '6–20 kg') {
        score += 20;
      }
      if (['6–10', '10+'].includes(data.outletsCount)) {
        score += 20;
        reasons.push('Multi-outlet food service chain');
      } else if (data.outletsCount === '2–5') {
        score += 10;
      }
      if (data.currentHingUse === 'Regular commercial use') {
        score += 15;
        reasons.push('Regular hing user');
      }
      break;
    }

    case 'WHOLESALE_BULK': {
      if (data.orderPattern === 'Recurring wholesale' || data.orderPattern === 'Monthly contract') {
        score += 25;
        reasons.push('Recurring wholesale procurement');
      }
      if (['₹50k–1 Lakh', '₹1–5 Lakhs', 'Above ₹5 Lakhs'].includes(data.expectedOrderValue)) {
        score += 30;
        reasons.push('High order value target');
      }
      if (data.businessType === 'Wholesaler / Mandi Trader' || data.businessType === 'Food Manufacturer') {
        score += 15;
      }
      break;
    }

    case 'DISTRIBUTOR_SUPER_STOCKIST': {
      // Network (25)
      if (data.activeOutletsCount === '100–300 outlets' || data.activeOutletsCount === '300+ outlets') {
        score += 25;
        reasons.push('Extensive retail network (100+ stores)');
      } else if (data.activeOutletsCount === '50–100 outlets') {
        score += 15;
      }
      // Stock capacity (15)
      if (['₹3–5 Lakhs', 'Above ₹5 Lakhs'].includes(data.initialStockCapacity)) {
        score += 20;
        reasons.push('Strong working capital (₹3L+)');
      } else if (data.initialStockCapacity === '₹1–3 Lakhs') {
        score += 12;
      }
      // Infrastructure / Warehouse (15)
      if (data.warehouseStatus === 'Owned warehouse with delivery vehicles') {
        score += 15;
        reasons.push('Owned warehouse & fleet logistics');
      }
      // Sales Team (15)
      if (data.salesTeamSize === '5–10 sales personnel' || data.salesTeamSize === '10+ dedicated field team') {
        score += 15;
        reasons.push('Dedicated sales field force');
      }
      break;
    }

    case 'EXPORT': {
      if (data.buyerType === 'Importer' || data.buyerType === 'Overseas Distributor') {
        score += 25;
        reasons.push('Established foreign importer/distributor');
      }
      if (data.currentHingImports === 'Yes, actively importing') {
        score += 20;
        reasons.push('Existing spices import history');
      }
      if (data.frequency === 'Monthly container / regular' || data.frequency === 'Quarterly shipments') {
        score += 20;
        reasons.push('Container-scale recurring orders');
      }
      if (data.email && data.country) {
        score += 10;
      }
      break;
    }

    case 'PRIVATE_LABEL': {
      if (data.brandStatus === 'Existing sales & looking for new contract packer') {
        score += 25;
        reasons.push('Existing brand with active sales');
      }
      if (['Above 5,000 units', '10,000+ units batch'].includes(data.batchVolume)) {
        score += 25;
        reasons.push('Large manufacturing batch size');
      }
      if (data.specClarity === 'Fully finalized artwork & specifications ready') {
        score += 20;
        reasons.push('Ready specs & formulation');
      }
      break;
    }

    case 'RAW_HING': {
      if (data.businessType === 'Hing Manufacturer / Compounder' || data.businessType === 'Pharmaceutical / Ayurvedic Processor') {
        score += 25;
        reasons.push('Direct industrial processor/manufacturer');
      }
      if (['100–500 kg', '500+ kg bulk batch'].includes(data.quantityRange)) {
        score += 30;
        reasons.push('Bulk raw procurement (100kg+)');
      }
      if (data.purchasePattern === 'Regular monthly raw procurement') {
        score += 15;
      }
      break;
    }

    default: {
      if (data.name && data.phone && data.requirement) {
        score += 20;
      }
    }
  }

  // Bound score
  score = Math.min(100, Math.max(0, score));

  // Determine Priority Label
  let priority = 'NURTURE';
  if (score >= 60) {
    priority = 'HOT';
  } else if (score >= 35) {
    priority = 'WARM';
  } else {
    priority = 'NURTURE';
  }

  return {
    score,
    priority,
    reasons
  };
}
