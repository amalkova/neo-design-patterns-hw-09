import {
  existsSync,
  mkdirSync,
  writeFileSync,
} from "fs";
import { dirname } from "path";
import { DataExporter } from "./DataExporter";

const OUTPUT_PATH = "./dist/users.csv";

export class CsvExporter extends DataExporter {
  protected render(): string {
    const header = "id,name,email,phone";

    const rows = this.data.map((user) =>
      [
        user.id,
        user.name,
        user.email,
        user.phone,
      ]
        .map((value) => this.escapeCsv(value))
        .join(",")
    );

    return [header, ...rows].join("\n");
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

  private escapeCsv(
    value: string | number
  ): string {
    const text = String(value);

    if (!/[",\r\n]/.test(text)) {
      return text;
    }

    return `"${text.replace(/"/g, '""')}"`;
  }
}