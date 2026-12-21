import { Background, CursorGlow } from "@/components/fx";
import { Navbar } from "@/components/site/navbar";
import { Footer, WhatsAppFab } from "@/components/site/footer";
import { getPublicData } from "@/lib/data";

export const revalidate = 60;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await getPublicData();
  return (
    <>
      <Background />
      <CursorGlow />
      <Navbar name={profile.full_name} />
      <main id="main" className="relative z-[2]">{children}</main>
      <Footer name={profile.full_name} />
      <WhatsAppFab />
    </>
  );
}
