import "@fontsource-variable/plus-jakarta-sans";
import Navbar from "@/components/publik/Navbar";
import Footer from "@/components/publik/Footer";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-white font-['Plus_Jakarta_Sans_Variable',system-ui,sans-serif]">
      <Navbar />
      <main className="min-h-[60vh]">{children}</main>
      <Footer />
    </div>
  );
}
