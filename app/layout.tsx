import { Metadata } from "next";
import "./globals.css";
// import TanStackProvider from "@/shared/providers/TanStackProvider";
// import AuthProvider from "@/shared/providers/AuthProvider";
import Footer from "@/features/Footer/components/Footer";
import Header from "@/features/Header/components/Header";

export const metadata: Metadata = {
    title: 'Family-stock',
    description: 'Family stock',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {/* <TanStackProvider> */}
          {/* <AuthProvider> */}
            <Header/>
            <main>{children}</main>
            <Footer/>
          {/* </AuthProvider> */}
        {/* </TanStackProvider> */}
      </body>
    </html>
  );
}