import fs from "node:fs";
import path from "node:path";
import { staticData } from "../data/index";

export class ExternalPersistenceRequiredError extends Error {
  constructor() {
    super("A gravação de dados está desativada. Configure um armazenamento persistente para habilitá-la.");
    this.name = "ExternalPersistenceRequiredError";
  }
}

export class JsonRepository {
  constructor(private readonly dataDirectory = path.resolve(process.cwd(), "src", "data")) {}

  read<T>(fileName: string): T {
    if (process.env.JSON_PERSISTENCE_READ_ONLY === "true") {
      return staticData[fileName as keyof typeof staticData] as T;
    }
    const filePath = path.join(this.dataDirectory, fileName);
    return JSON.parse(fs.readFileSync(filePath, "utf8")) as T;
  }

  write<T>(fileName: string, data: T): void {
    if (process.env.JSON_PERSISTENCE_READ_ONLY === "true") throw new ExternalPersistenceRequiredError();

    const filePath = path.join(this.dataDirectory, fileName);
    const temporaryPath = `${filePath}.${process.pid}.tmp`;
    fs.mkdirSync(this.dataDirectory, { recursive: true });
    fs.writeFileSync(temporaryPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
    fs.renameSync(temporaryPath, filePath);
  }
}

export const jsonRepository = new JsonRepository();
