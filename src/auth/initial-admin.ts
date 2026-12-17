import bcrypt from "bcrypt";
import { environment } from "../config/environment";
import { prisma } from "../database/prisma";

export async function ensureInitialAdmin(): Promise<void> {
  if (await prisma.user.count() > 0) return;

  const { initialAdminName, initialAdminUsername, initialAdminPassword } = environment;
  const username = initialAdminUsername?.trim();
  if (!username || !/^[a-zA-Z0-9._-]{3,40}$/.test(username) || !initialAdminPassword || initialAdminPassword.length < 12) {
    throw new Error("Configure ADMIN_INITIAL_USERNAME e ADMIN_INITIAL_PASSWORD (mínimo 12 caracteres) para criar o primeiro acesso.");
  }

  await prisma.user.create({
    data: {
      name: initialAdminName?.trim() || "Administradora",
      username,
      password: await bcrypt.hash(initialAdminPassword, 12),
      permissionType: "admin",
      firstAccess: true,
      active: true,
    },
  });
}
