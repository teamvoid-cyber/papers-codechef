"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ChildrenWrapper from "@/components/ChildrenWrapper";
import { CoursesProvider } from "@/context/courseContext";

export default function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const isAdminPage = pathname.startsWith("/admin");

  if (isAdminPage) {
    return <>{children}</>;
  }

  return (
    <div className="bg-[#F3F5FF] dark:bg-[#070114]">
      <CoursesProvider>
        <Navbar />
        <ChildrenWrapper>{children}</ChildrenWrapper>
        <Footer />
      </CoursesProvider>
    </div>
  );
}