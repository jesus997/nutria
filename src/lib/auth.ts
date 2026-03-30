import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  providers: [Google],
  session: { strategy: "jwt" },
  callbacks: {
    async signIn({ user }) {
      const allowed = process.env.ALLOWED_EMAILS;
      if (allowed) {
        const emails = allowed.split(",").map((e) => e.trim().toLowerCase());
        if (emails.includes(user.email?.toLowerCase() ?? "")) return true;
      }

      if (user.email) {
        const existing = await prisma.user.findUnique({ where: { email: user.email } });
        if (existing) return true;
      }

      return false;
    },
    async jwt({ token, user }) {
      // On first sign-in, user object is available
      if (user?.email) {
        // Ensure user exists in DB (needed with JWT strategy + Prisma adapter)
        const dbUser = await prisma.user.upsert({
          where: { email: user.email },
          update: {},
          create: {
            email: user.email,
            name: user.name,
            image: user.image,
          },
          select: { id: true, role: true },
        });
        token.id = dbUser.id;
        token.role = dbUser.role;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id as string;
      session.user.role = token.role as string;
      return session;
    },
  },
});
