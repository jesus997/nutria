import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b px-6 py-3 flex items-center justify-between">
        <Link href="/admin/alimentos" className="font-semibold text-lg">
          NutrIA — Admin
        </Link>
        <nav className="flex gap-4 text-sm">
          <Link href="/admin/alimentos" className="text-muted-foreground hover:text-foreground">
            Alimentos
          </Link>
          <Link href="/" className="text-muted-foreground hover:text-foreground">
            Ver app
          </Link>
        </nav>
      </header>
      <main className="max-w-4xl mx-auto px-6 py-8">{children}</main>
    </div>
  );
}
