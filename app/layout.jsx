import "./globals.css";

export const metadata = {
  title: "Tractors – The Beginner's Guide",
  description: "A scroll-driven 3D tractor experience built with Three.js and GSAP",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div id="canvas-container" />
        {children}
      </body>
    </html>
  );
}
