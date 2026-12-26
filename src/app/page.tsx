import { connection } from "next/server";
import StaticPage from "./static-page";

export default async function HomePage() {
  await connection();
  return <StaticPage fileName="index.html" stylesheet="/styles.css" script="/app.js" />;
}
