import "dotenv/config";

const isProduction = process.env.NODE_ENV === "production";
const sessionSecret = process.env.SESSION_SECRET;
if (isProduction && (!sessionSecret || sessionSecret.length < 32)) {
  throw new Error("SESSION_SECRET deve conter pelo menos 32 caracteres em produção.");
}

export const environment = {
  port: Number(process.env.PORT || 3000),
  sessionSecret: sessionSecret || "menck-development-secret",
  initialAdminName: process.env.ADMIN_INITIAL_NAME,
  initialAdminUsername: process.env.ADMIN_INITIAL_USERNAME,
  initialAdminPassword: process.env.ADMIN_INITIAL_PASSWORD,
  whatsappNumber: process.env.WHATSAPP_NUMBER || "5511999999999",
  isProduction,
};
