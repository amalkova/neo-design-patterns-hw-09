import {
  existsSync,
  mkdirSync,
  writeFileSync,
} from "fs";
import { dirname } from "path";
import { DataExporter } from "./DataExporter";

const OUTPUT_PATH = "./dist/users.json";

export class JsonExporter extends DataExporter {
  protected render(): string {
    return JSON.stringify(
      this.data,
      null,
      2
    );
  }

  protected save(): void {
    const outputDirectory =
      dirname(OUTPUT_PATH);

    if (!existsSync(outputDirectory)) {
      mkdirSync(outputDirectory, {
        recursive: true,
      });
    }

    writeFileSync(
      OUTPUT_PATH,
      this.result,
      "utf8"
    );
  }
}