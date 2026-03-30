import { auth, signIn, signOut } from "@/lib/auth";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { getFoodSuggestions } from "@/lib/data/suggestions";
import { FoodSearch } from "@/components/food/food-search";
import { FoodCategory } from "@prisma/client";

export default async function HomePage() {
  const session = await auth();
  const userId = session?.user?.id;
  const user = session?.user;

  const suggestions = userId
    ? await getFoodSuggestions(userId)
    : await prisma.food.findMany({
        select: { id: true, name: true, slug: true, servingSize: true, category: true },
        orderBy: { name: "asc" },
        take: 6,
      }).then((foods) => foods.map((f) => ({ ...f, category: f.category as FoodCategory | null, isFavorite: false })));

  const favoriteIds = suggestions.filter((s) => s.isFavorite).map((s) => s.id);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Session button — top right, no border */}
      <div className="absolute top-4 right-4">
        {user ? (
          <div className="flex items-center gap-3">
            {user.image && (
              <Image src={user.image} alt={user.name ?? ""} width={28} height={28} className="rounded-full" />
            )}
            <span className="text-sm text-muted-foreground">{user.name}</span>
            {session?.user?.role === "ADMIN" && (
              <a href="/admin" className="text-sm text-muted-foreground hover:text-foreground">
                Admin
              </a>
            )}
            <form action={async () => { "use server"; await signOut({ redirectTo: "/" }); }}>
              <button type="submit" className="text-sm text-muted-foreground hover:text-foreground">
                Salir
              </button>
            </form>
          </div>
        ) : (
          <form action={async () => { "use server"; await signIn("google"); }}>
            <button type="submit" className="text-sm text-muted-foreground hover:text-foreground">
              Iniciar sesión
            </button>
          </form>
        )}
      </div>

      <main className="flex-1 flex flex-col items-center px-4 pt-16 pb-8">
        <div className="w-full max-w-xl space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">NutrIA</h1>
            <p className="text-muted-foreground">
              Busca un alimento y descubre sus equivalencias
            </p>
          </div>
          <FoodSearch
            suggestions={suggestions}
            initialFavoriteIds={favoriteIds}
            isAuthenticated={!!userId}
          />
        </div>
      </main>
    </div>
  );
}
