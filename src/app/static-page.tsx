import fs from "node:fs";
import path from "node:path";
import Script from "next/script";

export default function StaticPage({ fileName, script, stylesheet }: { fileName: string; script: string; stylesheet: string }) {
  const html = fs.readFileSync(path.resolve(process.cwd(), "public", fileName), "utf8");
  const body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]
    .replace(/<script[^>]*src="[^"]+"[^>]*><\/script>/gi, "") || "";

  return (
    <>
      <link rel="stylesheet" href={stylesheet} />
      <div dangerouslySetInnerHTML={{ __html: body }} />
      <Script src={script} strategy="afterInteractive" />
    </>
  );
}
