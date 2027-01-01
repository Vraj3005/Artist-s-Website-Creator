import "./studio.css";
import type { ReactNode } from "react";
export const metadata = { title: "Studio · Sedani" };
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
