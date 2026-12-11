
import "./globals.css";
import Navbar from "../components/Navbar";

export const metadata = {
  title: "CareerHub | Find Your Dream Job",
  description:
    "Discover exciting career opportunities and find your dream job with CareerHub.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
