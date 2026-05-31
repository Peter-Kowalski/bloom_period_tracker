import type { SupabaseClient } from "@supabase/supabase-js";

function randomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export async function getOrCreateInviteCode(
  supabase: SupabaseClient,
  userId: string
): Promise<string> {
  const { data: existing } = await supabase
    .from("couples")
    .select("id, invite_code")
    .eq("owner_id", userId)
    .maybeSingle();

  if (existing?.invite_code) {
    await supabase.from("couple_members").upsert(
      { couple_id: existing.id, user_id: userId, role: "owner" },
      { onConflict: "couple_id,user_id" }
    );
    return existing.invite_code;
  }

  let code = randomCode();
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data: couple, error } = await supabase
      .from("couples")
      .insert({ owner_id: userId, invite_code: code })
      .select("id, invite_code")
      .single();

    if (!error && couple) {
      await supabase.from("couple_members").upsert({
        couple_id: couple.id,
        user_id: userId,
        role: "owner",
      });
      return couple.invite_code;
    }
    code = randomCode();
  }
  throw new Error("Could not generate invite code");
}

export async function joinCoupleByCode(
  supabase: SupabaseClient,
  userId: string,
  code: string
): Promise<{ error?: string }> {
  const { data: couple, error: findError } = await supabase
    .from("couples")
    .select("id, owner_id")
    .eq("invite_code", code.toUpperCase())
    .maybeSingle();

  if (findError || !couple) {
    return { error: "Invalid invite code" };
  }

  if (couple.owner_id === userId) {
    return { error: "You cannot join your own couple" };
  }

  const { data: existingMember } = await supabase
    .from("couple_members")
    .select("couple_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (existingMember) {
    return { error: "You are already linked to a couple" };
  }

  const { error: memberError } = await supabase.from("couple_members").insert({
    couple_id: couple.id,
    user_id: userId,
    role: "partner",
  });

  if (memberError) return { error: memberError.message };

  await supabase.from("profiles").update({ role: "partner" }).eq("id", userId);

  const { data: ownerMember } = await supabase
    .from("couple_members")
    .select("user_id")
    .eq("couple_id", couple.id)
    .eq("user_id", couple.owner_id)
    .maybeSingle();

  if (!ownerMember) {
    await supabase.from("couple_members").insert({
      couple_id: couple.id,
      user_id: couple.owner_id,
      role: "owner",
    });
  }

  return {};
}

export async function getCoupleForUser(
  supabase: SupabaseClient,
  userId: string
) {
  const { data: membership } = await supabase
    .from("couple_members")
    .select("couple_id, role, couples(id, invite_code, owner_id)")
    .eq("user_id", userId)
    .maybeSingle();

  return membership;
}

export async function getPartnerProfile(
  supabase: SupabaseClient,
  coupleId: string,
  currentUserId: string
) {
  const { data: members } = await supabase
    .from("couple_members")
    .select("user_id, role, profiles(display_name)")
    .eq("couple_id", coupleId)
    .neq("user_id", currentUserId);

  return members?.[0] ?? null;
}
