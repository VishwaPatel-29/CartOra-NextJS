import { getSupabaseAdmin } from "../src/lib/supabase.js";

const email = process.argv[2]?.toLowerCase().trim();

if (!email) {
  console.log("Please provide an email address.");
  process.exit(1);
}

async function makeAdmin() {
  try {
    const supabase = getSupabaseAdmin();

    const { data: user, error: findError } = await supabase
      .from("profiles")
      .select("id, email, role")
      .eq("email", email)
      .maybeSingle();

    if (findError) {
      throw new Error(findError.message);
    }

    if (!user) {
      console.log("User not found. Register this account first.");
      process.exitCode = 1;
      return;
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ role: "ADMIN" })
      .eq("id", user.id);

    if (updateError) {
      throw new Error(updateError.message);
    }

    console.log("Admin role assigned successfully!");
    console.log("Admin email:", user.email);
  } catch (error) {
    console.error("Error:", error.message);
    process.exitCode = 1;
  }
}

makeAdmin();
