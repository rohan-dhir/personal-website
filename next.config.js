/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  // Allow dev-mode requests from local network IPs (e.g. testing on phone)
  allowedDevOrigins: ['10.95.95.186', '192.168.*', '10.0.*'],
};

module.exports = nextConfig;
