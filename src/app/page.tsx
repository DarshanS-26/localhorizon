
"use client";

import AdminDashboard from "@/app/admin/dashboard/page";

// Note: This is a temporary setup for debugging purposes.
// It directly renders the AdminDashboard on the homepage to isolate it
// from any authentication or routing issues.

export default function Home() {
  return (
    <AdminDashboard />
  );
}
