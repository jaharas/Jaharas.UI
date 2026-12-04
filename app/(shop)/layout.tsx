import { SiteHeader } from "@/components/site/site-header";

export default function ShopLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex flex-1 flex-col pt-(--header-h)">
        {children}
      </main>
    </>
  );
}
