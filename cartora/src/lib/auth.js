import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";

import { getSupabaseAdmin } from "@/lib/supabase";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials) {
        const email = credentials?.email?.toString().toLowerCase().trim();
        const password = credentials?.password?.toString();

        if (!email || !password) return null;

        try {
          const supabase = getSupabaseAdmin();
          const { data: profile, error } = await supabase
            .from("profiles")
            .select("id, name, email, password_hash, role, image")
            .eq("email", email)
            .maybeSingle();

          if (error || !profile || !profile.password_hash) return null;

          const valid = await bcrypt.compare(password, profile.password_hash);
          if (!valid) return null;

          return {
            id: profile.id,
            name: profile.name,
            email: profile.email,
            role: profile.role,
            image: profile.image || "",
          };
        } catch (err) {
          console.error("CREDENTIALS AUTHORIZE ERROR:", err);
          return null;
        }
      },
    }),

    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      authorization: {
        params: {
          prompt: "select_account",
        },
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },

  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "google") return true;

      try {
        if (!user.email) return false;
        const normalizedEmail = user.email.toLowerCase().trim();
        const supabase = getSupabaseAdmin();

        const { data: existing, error: findError } = await supabase
          .from("profiles")
          .select("id, role")
          .eq("email", normalizedEmail)
          .maybeSingle();

        if (findError) {
          console.error("GOOGLE FIND PROFILE ERROR:", findError);
          return false;
        }

        if (existing) {
          const { data: updated, error: updateError } = await supabase
            .from("profiles")
            .update({
              name: user.name || "Google User",
              image: user.image || "",
            })
            .eq("id", existing.id)
            .select("id, role")
            .single();

          if (updateError) {
            console.error("GOOGLE UPDATE PROFILE ERROR:", updateError);
            return false;
          }

          user.id = updated.id;
          user.role = updated.role;
          return true;
        }

        const { data: created, error: createError } = await supabase
          .from("profiles")
          .insert({
            name: user.name || "Google User",
            email: normalizedEmail,
            image: user.image || "",
            role: "USER",
            password_hash: "",
          })
          .select("id, role")
          .single();

        if (createError) {
          console.error("GOOGLE CREATE PROFILE ERROR:", createError);
          return false;
        }

        user.id = created.id;
        user.role = created.role;
        return true;
      } catch (error) {
        console.error("GOOGLE LOGIN ERROR:", error);
        return false;
      }
    },

    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role || "USER";
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
      }

      return session;
    },
  },

  pages: {
    signIn: "/login",
    error: "/login",
  },
});
