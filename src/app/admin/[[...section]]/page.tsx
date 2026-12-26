import { notFound } from "next/navigation";
import { connection } from "next/server";
import StaticPage from "../../static-page";

const sections = new Set(["login", "dashboard", "orders", "history", "reports", "products", "categories", "settings", "account", "backup"]);

export default async function AdminPage({ params }: { params: Promise<{ section?: string[] }> }) {
  await connection();
  const { section } = await params;
  if (section && (section.length !== 1 || !sections.has(section[0]))) notFound();
  return <StaticPage fileName="admin.html" stylesheet="/admin.css" script="/admin.js" />;
}
