import { ThemeSync } from "@/components/shell/services";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ThemeSync />
      {children}
    </>
  );
}
