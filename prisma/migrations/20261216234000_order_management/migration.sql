-- CreateTable
CREATE TABLE "pedidos" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "orderCode" TEXT NOT NULL,
    "checkoutToken" TEXT NOT NULL,
    "customerName" TEXT NOT NULL,
    "customerPhone" TEXT NOT NULL,
    "note" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'aguardando_pagamento',
    "totalCents" INTEGER NOT NULL,
    "paidAt" DATETIME,
    "completedAt" DATETIME,
    "closedReason" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "pedido_itens" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "productId" INTEGER,
    "productName" TEXT NOT NULL,
    "optionLabel" TEXT NOT NULL DEFAULT '',
    "quantity" INTEGER NOT NULL,
    "unitPriceCents" INTEGER NOT NULL,
    "lineTotalCents" INTEGER NOT NULL,
    "orderId" INTEGER NOT NULL,
    CONSTRAINT "pedido_itens_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "pedidos" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "pedido_itens_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "pedido_historico" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "fromStatus" TEXT NOT NULL DEFAULT '',
    "toStatus" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "reason" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "orderId" INTEGER NOT NULL,
    "userId" INTEGER,
    CONSTRAINT "pedido_historico_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "pedidos" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "pedido_historico_userId_fkey" FOREIGN KEY ("userId") REFERENCES "usuarios" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_usuarios" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "username" TEXT NOT NULL,
    "senha" TEXT NOT NULL,
    "nome" TEXT NOT NULL DEFAULT 'Administradora',
    "tipo_permissao" TEXT NOT NULL DEFAULT 'admin',
    "primeiro_acesso" BOOLEAN NOT NULL DEFAULT true,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criado_em" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_usuarios" ("ativo", "atualizado_em", "criado_em", "id", "nome", "primeiro_acesso", "senha", "tipo_permissao", "username") SELECT "ativo", "atualizado_em", "criado_em", "id", "nome", "primeiro_acesso", "senha", "tipo_permissao", "username" FROM "usuarios";
DROP TABLE "usuarios";
ALTER TABLE "new_usuarios" RENAME TO "usuarios";
CREATE UNIQUE INDEX "usuarios_username_key" ON "usuarios"("username");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "pedidos_orderCode_key" ON "pedidos"("orderCode");

-- CreateIndex
CREATE UNIQUE INDEX "pedidos_checkoutToken_key" ON "pedidos"("checkoutToken");

-- CreateIndex
CREATE INDEX "pedidos_status_createdAt_idx" ON "pedidos"("status", "createdAt");

-- CreateIndex
CREATE INDEX "pedidos_createdAt_idx" ON "pedidos"("createdAt");

-- CreateIndex
CREATE INDEX "pedido_itens_orderId_idx" ON "pedido_itens"("orderId");

-- CreateIndex
CREATE INDEX "pedido_historico_orderId_createdAt_idx" ON "pedido_historico"("orderId", "createdAt");

