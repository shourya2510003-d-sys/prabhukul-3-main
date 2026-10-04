const fs = require('fs');

const rawObj = {
  a: 1,
  b: "data:image/jpeg;base64,123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890", // > 100 chars for testing
  c: { d: "data:image/png;base64,098765432109876543210987654321098765432109876543210987654321098765432109876543210987654321098765432109876543210987654321" }
};

const traverseAndMigrate = async (obj) => {
  let mutated = false;
  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i++) {
      if (typeof obj[i] === 'string' && obj[i].startsWith('data:image/') && obj[i].length > 100) {
        obj[i] = "idb://test_key";
        mutated = true;
      } else if (typeof obj[i] === 'object' && obj[i] !== null) {
        if (await traverseAndMigrate(obj[i])) mutated = true;
      }
    }
  } else if (typeof obj === 'object' && obj !== null) {
    for (const key of Object.keys(obj)) {
      if (typeof obj[key] === 'string' && obj[key].startsWith('data:image/') && obj[key].length > 100) {
        obj[key] = "idb://test_key";
        mutated = true;
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        if (await traverseAndMigrate(obj[key])) mutated = true;
      }
    }
  }
  return mutated;
};

(async () => {
  const mutated = await traverseAndMigrate(rawObj);
  console.log("Mutated:", mutated);
  console.log("Result:", JSON.stringify(rawObj, null, 2));
})();
