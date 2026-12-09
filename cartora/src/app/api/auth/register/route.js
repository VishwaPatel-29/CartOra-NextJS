import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { getSupabaseAdmin } from "@/lib/supabase";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must contain at least 2 characters"),
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(8, "Password must contain at least 8 characters"),
});

export async function POST(request) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Malformed JSON request body" },
        { status: 400 }
      );
    }

    const result = registerSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            result.error.issues[0]?.message || "Invalid registration details",
        },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { name, email, password } = result.data;
    const normalizedEmail = email.toLowerCase().trim();

    const { data: existingUser, error: findError } = await supabase
      .from("profiles")
      .select("id")
      .eq("email", normalizedEmail)
      .maybeSingle();

    if (findError) {
      if (
        findError.code === "PGRST205" ||
        findError.code === "42501" ||
        findError.message?.includes("schema cache") ||
        findError.message?.includes("permission denied")
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Database tables or permissions are not initialized yet. Please run the Supabase SQL migrations (001–004) in SQL Editor.",
          },
          { status: 503 }
        );
      }
      throw new Error(findError.message);
    }

    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "Email already registered" },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const { data: user, error: insertError } = await supabase
      .from("profiles")
      .insert({
        name: name.trim(),
        email: normalizedEmail,
        password_hash: hashedPassword,
        role: "USER",
      })
      .select("id, name, email")
      .single();

    if (insertError) {
      if (insertError.code === "23505") {
        return NextResponse.json(
          { success: false, message: "Email already registered" },
          { status: 409 }
        );
      }
      throw new Error(insertError.message);
    }

    return NextResponse.json(
      {
        success: true,
        message: "Account created successfully",
        user,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("REGISTER ERROR:", error);

    return NextResponse.json(
      { success: false, message: "Registration failed. Please try again." },
      { status: 500 }
    );
  }
}
