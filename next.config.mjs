/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    agentUpgrade: 'security',
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'oldprince.com.ar',
      },
      {
        protocol: 'https',
        hostname: 'www.oldprince.com.ar',
      },
      {
        protocol: 'https',
        hostname: 'marspetcareaprimocdn.petcare.global',
      },
    ],
  },
};

export default nextConfig;
