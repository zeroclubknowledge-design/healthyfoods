import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import { ConfirmDialogHost } from "@/features/dashboard/components/ConfirmDialog";
import "./globals.css";

export const metadata: Metadata = {
  title: "Healthyfoods Dashboard",
  description: "Admin dashboard for Healthy Foods",
};

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
      <Toaster />
      <ConfirmDialogHost />
    </ThemeProvider>
  );
}
