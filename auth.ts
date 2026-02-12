import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { compare } from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createUniqueWaitlistEntry } from "@/lib/waitlist";
import { Role, SocialProvider } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: Role;
  }
}

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/auth/login",
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
        if (!user?.passwordHash) return null;

        const matches = await compare(parsed.data.password, user.passwordHash);
        if (!matches) return null;

        return { id: user.id, email: user.email, role: user.role };
      },
    }),
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      authorization: {
        params: {
          scope: "openid email profile https://www.googleapis.com/auth/youtube.readonly",
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider !== "google") return true;

      const email = user.email ?? profile?.email;
      if (!email) return false;

      let dbUser = await prisma.user.findUnique({ where: { email }, include: { waitlistEntry: true } });
      if (dbUser?.role === Role.BRAND) return false;

      if (!dbUser) {
        dbUser = await prisma.user.create({
          data: {
            email,
            role: Role.CREATOR,
            profile: {
              create: {
                displayName: user.name ?? "Creator",
              },
            },
          },
          include: { waitlistEntry: true },
        });
      }

      await prisma.account.upsert({
        where: {
          provider_providerAccountId: {
            provider: account.provider,
            providerAccountId: account.providerAccountId,
          },
        },
        update: {
          userId: dbUser.id,
          access_token: account.access_token,
          refresh_token: account.refresh_token,
          expires_at: account.expires_at,
          scope: account.scope,
          token_type: account.token_type,
          id_token: account.id_token,
          session_state: account.session_state?.toString(),
        },
        create: {
          userId: dbUser.id,
          type: account.type,
          provider: account.provider,
          providerAccountId: account.providerAccountId,
          access_token: account.access_token,
          refresh_token: account.refresh_token,
          expires_at: account.expires_at,
          scope: account.scope,
          token_type: account.token_type,
          id_token: account.id_token,
          session_state: account.session_state?.toString(),
        },
      });

      await prisma.socialAccount.upsert({
        where: {
          userId_provider: {
            userId: dbUser.id,
            provider: SocialProvider.GOOGLE,
          },
        },
        update: {
          providerAccountId: account.providerAccountId,
          accessToken: account.access_token,
          refreshToken: account.refresh_token,
          expiresAt: account.expires_at ? new Date(account.expires_at * 1000) : null,
        },
        create: {
          userId: dbUser.id,
          provider: SocialProvider.GOOGLE,
          providerAccountId: account.providerAccountId,
          accessToken: account.access_token,
          refreshToken: account.refresh_token,
          expiresAt: account.expires_at ? new Date(account.expires_at * 1000) : null,
          // TODO: Encrypt OAuth tokens at rest before production rollout.
        },
      });

      user.id = dbUser.id;
      user.role = dbUser.role;
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: Role }).role;
      }

      if (!token.role && token.email) {
        const dbUser = await prisma.user.findUnique({ where: { email: token.email } });
        token.role = dbUser?.role;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.role = token.role ?? Role.CREATOR;
      }
      return session;
    },
  },
  events: {
    async createUser({ user }) {
      const dbUser = await prisma.user.findUnique({ where: { id: user.id }, include: { waitlistEntry: true } });
      if (dbUser?.role === Role.BRAND && !dbUser.waitlistEntry) {
        await createUniqueWaitlistEntry(dbUser.id);
      }
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
});
