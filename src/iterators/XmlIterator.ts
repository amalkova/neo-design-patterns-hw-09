import { readFileSync } from "fs";
import { XMLParser } from "fast-xml-parser";
import { UserData } from "../data/UserData";

interface ParsedXmlUser {
  id: string | number;
  name: string;
  email: string;
  phone: string;
}

interface ParsedXmlDocument {
  users?: {
    user?: ParsedXmlUser | ParsedXmlUser[];
  };
}

export class XmlIterator
  implements Iterable<UserData>
{
  private readonly users: UserData[];

  constructor(filePath: string) {
    const content = readFileSync(
      filePath,
      "utf8"
    );

    const parser = new XMLParser({
      ignoreAttributes: true,
      parseTagValue: false,
      trimValues: true,
    });

    const parsed = parser.parse(
      content
    ) as ParsedXmlDocument;

    const parsedUsers =
      parsed.users?.user;

    const users = parsedUsers
      ? Array.isArray(parsedUsers)
        ? parsedUsers
        : [parsedUsers]
      : [];

    this.users = users.map((user) => ({
      id: Number(user.id),
      name: user.name,
      email: user.email,
      phone: user.phone,
    }));
  }

  [Symbol.iterator](): Iterator<UserData> {
    return this.users[Symbol.iterator]();
  }
}