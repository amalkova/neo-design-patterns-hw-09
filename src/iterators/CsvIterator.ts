import { readFileSync } from "fs";
import { UserData } from "../data/UserData";

export class CsvIterator
  implements Iterable<UserData>
{
  private readonly users: UserData[];

  constructor(filePath: string) {
    const content = readFileSync(
      filePath,
      "utf8"
    );

    const [, ...rows] = content
      .trim()
      .split(/\r?\n/);

    this.users = rows
      .filter((row) => row.length > 0)
      .map((row) => {
        const [
          id = "",
          name = "",
          email = "",
          phone = "",
        ] = this.parseRow(row);

        return {
          id: Number(id),
          name,
          email,
          phone,
        };
      });
  }

  [Symbol.iterator](): Iterator<UserData> {
    return this.users[Symbol.iterator]();
  }

  private parseRow(row: string): string[] {
    const values: string[] = [];
    let currentValue = "";
    let insideQuotes = false;

    for (
      let index = 0;
      index < row.length;
      index += 1
    ) {
      const character = row[index];

      if (character === '"') {
        const nextCharacter =
          row[index + 1];

        if (
          insideQuotes &&
          nextCharacter === '"'
        ) {
          currentValue += '"';
          index += 1;
        } else {
          insideQuotes = !insideQuotes;
        }
      } else if (
        character === "," &&
        !insideQuotes
      ) {
        values.push(currentValue);
        currentValue = "";
      } else {
        currentValue += character;
      }
    }

    values.push(currentValue);

    return values;
  }
}