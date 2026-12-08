import type { Metadata } from "next";
import AdminApp from "@/components/admin/AdminApp";

export const metadata: Metadata = {
    title: "Admin | Baity",
    robots: { index: false, follow: false },
};

export default function AdminPage() {
    return (
        <main className="min-h-screen bg-cream text-ink">
            <AdminApp />
        </main>
    );
}
