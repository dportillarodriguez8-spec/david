"use client";

import type { PersistedData } from "../store";
import { getSupabase } from "./client";

/**
 * Sincronización con la nube (Supabase).
 * Guarda todo el estado del estudiante como un documento JSON por usuario
 * (tabla `user_data`). Estrategia "última escritura gana" usando updatedAt.
 */

export async function fetchRemote(userId: string): Promise<{ data: PersistedData; updated_at: string } | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data, error } = await sb.from("user_data").select("data, updated_at").eq("user_id", userId).maybeSingle();
  if (error) throw new Error(error.message);
  return data as { data: PersistedData; updated_at: string } | null;
}

export async function pushRemote(userId: string, data: PersistedData): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;
  // El estado del temporizador es local de cada dispositivo
  const { focus: _focus, ...rest } = data;
  void _focus;
  const { error } = await sb.from("user_data").upsert({ user_id: userId, data: rest, updated_at: data.updatedAt });
  if (error) throw new Error(error.message);
}
