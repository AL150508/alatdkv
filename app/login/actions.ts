"use server";

import { redirect } from "next/navigation";
import {
  clearAdminSessionCookie,
  setAdminSessionCookie,
  verifyAdminPassword,
} from "@/lib/auth";

export interface LoginActionState {
  error?: string;
}

export async function loginAdminAction(
  _prevState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const password = String(formData.get("password") ?? "").trim();

  if (!password) {
    return {
      error: "Kata sandi wajib diisi untuk masuk ke dashboard admin.",
    };
  }

  let isValid = false;
  try {
    isValid = verifyAdminPassword(password);
  } catch {
    return {
      error:
        "Konfigurasi keamanan server belum lengkap. Hubungi pengelola sistem.",
    };
  }

  if (!isValid) {
    return {
      error: "Kata sandi salah. Periksa kembali sandi situs dan coba lagi.",
    };
  }

  await setAdminSessionCookie();
  redirect("/admin");
}

export async function logoutAdminAction(): Promise<void> {
  await clearAdminSessionCookie();
  redirect("/login");
}
