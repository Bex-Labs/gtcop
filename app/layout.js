import { Source_Sans_3 } from "next/font/google";
import "./globals.css";

// Load the Source Sans 3 font
const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["300", "400", "600", "700"],
  display: "swap",
});

// Text shown in the browser tab, in Google results and when the site is shared.
// (Pages that set their own title, e.g. "About | GTCOP", use theirs instead.)
export const metadata = {
  metadataBase: new URL("https://www.gtcop.net"),
  title: "GTCOP | Global Telehealth Community of Practice",
  description:
    "GTCOP connects governments, implementers, researchers and funders to build country-led telehealth: national communities of practice, resources, and telehealth regulatory mapping across Africa.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={sourceSans.className}>{children}</body>
    </html>
  );
}