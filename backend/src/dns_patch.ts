import dns from 'dns';

// Ensure Google & Cloudflare DNS resolvers are used to bypass ISP DNS blocks on Neon hosts
dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);

const originalLookup = dns.lookup;
// @ts-ignore
dns.lookup = (hostname: string, options: any, callback: any) => {
  if (typeof options === 'function') {
    callback = options;
    options = {};
  }
  if (hostname && hostname.includes('neon.tech')) {
    dns.resolve4(hostname, (err, addresses) => {
      if (!err && addresses && addresses.length > 0) {
        if (options && options.all) {
          return callback(null, addresses.map(addr => ({ address: addr, family: 4 })));
        }
        return callback(null, addresses[0], 4);
      }
      return originalLookup(hostname, options, callback);
    });
  } else {
    return originalLookup(hostname, options, callback);
  }
};
