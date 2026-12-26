import type { User } from "../types/domain";

function environmentUser(): User | null {
  const username = process.env.ADMIN_INITIAL_USERNAME?.trim();
  const password = process.env.ADMIN_INITIAL_PASSWORD;
  if (!username || !password) return null;
  return {
    id: 0,
    username,
    password,
    name: process.env.ADMIN_INITIAL_NAME?.trim() || "Administradora",
    permissionType: "admin",
    active: true,
  };
}

export async function authenticateAdmin(username: string, password: string) {
  const user = environmentUser();
  return user?.username === username && user.password === password ? user : null;
}

export function getUserById(id: number): User | null {
  return id === 0 ? environmentUser() : null;
}
