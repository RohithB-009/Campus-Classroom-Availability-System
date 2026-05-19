// Hardcoded admin access code (per project requirements).
// Stored client-side only for gating UI; all destructive ops are also
// verified server-side in admin.functions.ts using this same constant.
export const ADMIN_CODE = "ROOMFINDER-ADMIN-2025";

const KEY = "roomfinder.admin";

export function isAdmin(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(KEY) === ADMIN_CODE;
}

export function signInAdmin(code: string): boolean {
  if (code.trim() !== ADMIN_CODE) return false;
  localStorage.setItem(KEY, ADMIN_CODE);
  return true;
}

export function signOutAdmin() {
  localStorage.removeItem(KEY);
}
