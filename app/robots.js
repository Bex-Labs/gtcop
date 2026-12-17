// Creates www.gtcop.net/robots.txt
// Tells Google: list the public pages, skip the sign-in and private areas.
// (This is not security — sign-in and 2FA protect those areas. It just keeps them out of search results.)
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/contributor",
        "/mfa",
        "/auth",
        "/sign-in",
        "/forgot-password",
        "/reset-password",
        "/find",
      ],
    },
    sitemap: "https://www.gtcop.net/sitemap.xml",
  };
}