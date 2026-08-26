import { readFileSync } from "fs";
import { UserData } from "../data/UserData";

export class JsonIterator
  implements Iterable<UserData>
{
  private readonly users: UserData[];

  constructor(filePath: string) {
    const content = readFileSync(
      filePath,
      "utf8"
    );

    const parsed: unknown =
      JSON.parse(content);

    if (!Array.isArray(parsed)) {
      throw new Error(
        "JSON file must contain an array of users"
      );
    }

    this.users = (
      parsed as UserData[]
    ).map(({ id, name, email, phone }) => ({
      id,
      name,
      email,
      phone,
    }));
  }

  [Symbol.iterator](): Iterator<UserData> {
    return this.users[Symbol.iterator]();
  }
}