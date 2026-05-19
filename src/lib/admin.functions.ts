import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { ADMIN_CODE } from "./admin";

const withAdmin = z.object({ adminCode: z.string() });

function check(code: string) {
  if (code !== ADMIN_CODE) throw new Error("Invalid admin code");
}

export const adminAddSlotMapping = createServerFn({ method: "POST" })
  .inputValidator(
    withAdmin.extend({
      slot: z.string().min(1).max(8).regex(/^[A-Za-z0-9]+$/),
      roomId: z.string().min(1).max(32),
      label: z.string().max(64).optional(),
    }).parse,
  )
  .handler(async ({ data }) => {
    check(data.adminCode);
    const slot = data.slot.toUpperCase();

    // Conflict check: same slot already mapped to a different room?
    const { data: existing } = await supabaseAdmin
      .from("slot_mappings")
      .select("room_id")
      .eq("slot", slot);

    const conflict = (existing ?? []).find((r) => r.room_id !== data.roomId);
    const { error } = await supabaseAdmin
      .from("slot_mappings")
      .insert({ slot, room_id: data.roomId, label: data.label ?? null });
    if (error) throw new Error(error.message);
    return { ok: true, conflict: !!conflict };
  });

export const adminDeleteSlotMapping = createServerFn({ method: "POST" })
  .inputValidator(withAdmin.extend({ id: z.string().uuid() }).parse)
  .handler(async ({ data }) => {
    check(data.adminCode);
    const { error } = await supabaseAdmin
      .from("slot_mappings")
      .delete()
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminAddManualBlock = createServerFn({ method: "POST" })
  .inputValidator(
    withAdmin.extend({
      roomId: z.string().min(1).max(32),
      startsAt: z.string().min(1),
      endsAt: z.string().min(1),
      reason: z.string().max(120).optional(),
    }).parse,
  )
  .handler(async ({ data }) => {
    check(data.adminCode);
    const { error } = await supabaseAdmin.from("manual_blocks").insert({
      room_id: data.roomId,
      starts_at: data.startsAt,
      ends_at: data.endsAt,
      reason: data.reason ?? "Reserved",
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const adminDeleteManualBlock = createServerFn({ method: "POST" })
  .inputValidator(withAdmin.extend({ id: z.string().uuid() }).parse)
  .handler(async ({ data }) => {
    check(data.adminCode);
    const { error } = await supabaseAdmin
      .from("manual_blocks")
      .delete()
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
