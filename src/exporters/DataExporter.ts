import { UserData } from "../data/UserData";
import fetch from "node-fetch";

const USERS_API_URL =
  "https://jsonplaceholder.typicode.com/users";

export abstract class DataExporter {
  protected data: UserData[] = [];
  protected result = "";

  public async export(): Promise<void> {
    await this.load();
    this.transform();
    this.beforeRender();
    this.result = this.render();
    this.afterRender();
    this.save();
  }

  protected async load(): Promise<void> {
    const response = await fetch(USERS_API_URL);

    if (!response.ok) {
      throw new Error(
        `Failed to load users: ` +
          `${response.status} ${response.statusText}`
      );
    }

    const users =
      (await response.json()) as UserData[];

    if (!Array.isArray(users)) {
      throw new Error(
        "Users API returned an invalid response"
      );
    }

    this.data = users;
  }

  protected transform(): void {
    this.data = this.data
      .map(({ id, name, email, phone }) => ({
        id,
        name,
        email,
        phone,
      }))
      .sort((first, second) =>
        first.name.localeCompare(second.name)
      );
  }

  protected beforeRender(): void {
    // Hook for optional subclass behavior.
  }

  protected afterRender(): void {
    // Hook for optional subclass behavior.
  }

  protected abstract render(): string;

  protected abstract save(): void;
}