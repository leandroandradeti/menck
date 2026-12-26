import StaticPage from "./static-page";

export default function HomePage() {
  return <StaticPage fileName="index.html" stylesheet="/styles.css" script="/app.js" />;
}
