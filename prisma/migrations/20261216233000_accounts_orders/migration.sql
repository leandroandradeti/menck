ALTER TABLE "User" RENAME TO "usuarios";
ALTER TABLE "usuarios" RENAME COLUMN "password" TO "senha";
ALTER TABLE "usuarios" RENAME COLUMN "name" TO "nome";
ALTER TABLE "usuarios" RENAME COLUMN "active" TO "ativo";
ALTER TABLE "usuarios" RENAME COLUMN "createdAt" TO "criado_em";
ALTER TABLE "usuarios" RENAME COLUMN "updatedAt" TO "atualizado_em";
ALTER TABLE "usuarios" ADD COLUMN "tipo_permissao" TEXT NOT NULL DEFAULT 'admin';
ALTER TABLE "usuarios" ADD COLUMN "primeiro_acesso" BOOLEAN NOT NULL DEFAULT true;
