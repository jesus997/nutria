import { auth, signIn, signOut } from "@/lib/auth";
import Image from "next/image";

export async function Header() {
  const session = await auth();
  const user = session?.user;

  return (
    <header className="border-b px-4 py-3 flex items-center justify-between">
      <span className="font-semibold">NutrIA</span>
      <div className="flex items-center gap-3">
        {user ? (
          <>
            {user.image && (
              <Image
                src={user.image}
                alt={user.name ?? ""}
                width={28}
                height={28}
                className="rounded-full"
              />
            )}
            <span className="text-sm text-muted-foreground hidden sm:block">
              {user.name ?? user.email}
            </span>
            <form action={async () => { "use server"; await signOut({ redirectTo: "/" }); }}>
              <button type="submit" className="text-sm text-muted-foreground hover:text-foreground">
                Cerrar sesión
              </button>
            </form>
          </>
        ) : (
          <form action={async () => { "use server"; await signIn("google"); }}>
            <button type="submit" className="text-sm font-medium hover:underline">
              Iniciar sesión
            </button>
          </form>
        )}
      </div>
    </header>
  );
}
