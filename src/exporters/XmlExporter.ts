import {
  existsSync,
  mkdirSync,
  writeFileSync,
} from "fs";
import { dirname } from "path";
import { DataExporter } from "./DataExporter";

const OUTPUT_PATH = "./dist/users.xml";

export class XmlExporter extends DataExporter {
  protected render(): string {
    const users = this.data
      .map((user) =>
        [
          "  <user>",
          `    <id>${user.id}</id>`,
          `    <name>${this.escapeXml(user.name)}</name>`,
          `    <email>${this.escapeXml(user.email)}</email>`,
          `    <phone>${this.escapeXml(user.phone)}</phone>`,
          "  </user>",
        ].join("\n")
      )
      .join("\n");

    return [
      '<?xml version="1.0" encoding="UTF-8"?>',
      "<users>",
      users,
      "</users>",
    ].join("\n");
  }

  protected afterRender(): void {
    this.result +=
      `\n<!-- Експорт згенеровано: ` +
      `${new Date().toISOString()} -->`;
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

  private escapeXml(
    value: string | number
  ): string {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }
}