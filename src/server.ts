import app from "./app";
import { environment } from "./config/environment";
import { ensureInitialAdmin } from "./auth/initial-admin";
import { prisma } from "./database/prisma";

async function start() {
  await ensureInitialAdmin();
  app.listen(environment.port, () => {
    console.log(`MENCK rodando em http://localhost:${environment.port}`);
  });
}

start().catch(async (error: unknown) => {
  console.error("Falha ao iniciar a aplicação:", error);
  await prisma.$disconnect();
  process.exitCode = 1;
});
