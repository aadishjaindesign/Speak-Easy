import "./globals.css";
import App from "@/components/App";
export const metadata = { title: "Speak Easy", description: "A 30-day English speaking practice app by Jains Computer, Jhotwara, Jaipur." };
export const viewport = { width: "device-width", initialScale: 1 };
export default function Layout({ children }) {
  return <html lang="en"><head>
    <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" />
  </head><body><App>{children}</App></body></html>;
}
