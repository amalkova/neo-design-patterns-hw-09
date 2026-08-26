# Домашнє завдання №9: Template Method та Iterator

Застосунок завантажує користувачів із зовнішнього API, перетворює дані, експортує їх у CSV, JSON та XML, а потім дозволяє послідовно обходити створені файли через окремі ітератори.

Проєкт демонструє два поведінкові патерни:

- **Template Method (Шаблонний метод)** — визначає спільну послідовність експорту;
- **Iterator (Ітератор)** — надає однаковий спосіб обходу даних із файлів різних форматів.

## Функціональність

Застосунок:

- отримує користувачів з `https://jsonplaceholder.typicode.com/users`;
- залишає лише поля `id`, `name`, `email`, `phone`;
- сортує користувачів за ім’ям;
- експортує дані у CSV, JSON та XML;
- зберігає результати в директорії `dist`;
- додає до XML timestamp генерації;
- читає кожен створений файл окремим ітератором;
- підтримує обхід користувачів через `for...of`.

## Структура проєкту

```text
src/
├── data/
│   └── UserData.ts
├── exporters/
│   ├── DataExporter.ts
│   ├── CsvExporter.ts
│   ├── JsonExporter.ts
│   └── XmlExporter.ts
├── iterators/
│   ├── CsvIterator.ts
│   ├── JsonIterator.ts
│   └── XmlIterator.ts
├── main-iterate.ts
└── main.ts
```

## Тип даних UserData

Після трансформації кожен користувач відповідає інтерфейсу:

```ts
export interface UserData {
  id: number;
  name: string;
  email: string;
  phone: string;
}
```

## Template Method

Патерн Template Method реалізовано в абстрактному класі `DataExporter`.

Метод `export()` визначає фіксовану послідовність експорту:

```ts
public async export(): Promise<void> {
  await this.load();
  this.transform();
  this.beforeRender();
  this.result = this.render();
  this.afterRender();
  this.save();
}
```

Алгоритм складається із шести кроків:

1. `load()` — завантажує користувачів із зовнішнього API.
2. `transform()` — вибирає потрібні поля і сортує користувачів.
3. `beforeRender()` — необов’язковий hook перед форматуванням.
4. `render()` — форматує дані у вибраний формат.
5. `afterRender()` — необов’язковий hook після форматування.
6. `save()` — зберігає результат у файл.

Метод `export()` не містить умовних переходів за форматом. Він описує лише незмінний алгоритм, а відмінності делегуються підкласам.

## Конкретні експортери

### CsvExporter

`CsvExporter`:

- формує заголовок `id,name,email,phone`;
- перетворює кожного користувача на CSV-рядок;
- екранує коми, лапки та переноси рядків;
- зберігає результат у `dist/users.csv`.

### JsonExporter

`JsonExporter`:

- використовує `JSON.stringify()` із форматуванням;
- зберігає результат у `dist/users.json`.

### XmlExporter

`XmlExporter`:

- формує XML-документ із кореневим елементом `<users>`;
- екранує спеціальні XML-символи;
- зберігає результат у `dist/users.xml`;
- перевизначає hook `afterRender()` і додає timestamp:

```ts
protected afterRender(): void {
  this.result +=
    `\n<!-- Експорт згенеровано: ` +
    `${new Date().toISOString()} -->`;
}
```

## Hook-методи

У базовому класі `beforeRender()` і `afterRender()` мають порожню реалізацію:

```ts
protected beforeRender(): void {
  // Hook for optional subclass behavior.
}

protected afterRender(): void {
  // Hook for optional subclass behavior.
}
```

Підкласи можуть перевизначати їх лише за потреби. CSV та JSON використовують стандартну порожню реалізацію, а XML перевизначає `afterRender()`.

## Iterator

Для кожного формату реалізовано окремий клас:

- `CsvIterator`;
- `JsonIterator`;
- `XmlIterator`.

Кожен ітератор:

1. отримує шлях до файлу через конструктор;
2. самостійно читає файл;
3. парсить дані у масив `UserData`;
4. реалізує `[Symbol.iterator]()`;
5. повертає по одному користувачу за ітерацію.

Спільний протокол:

```ts
[Symbol.iterator](): Iterator<UserData> {
  return this.users[Symbol.iterator]();
}
```

Завдяки цьому всі формати використовуються однаково:

```ts
for (const user of new CsvIterator(
  "./dist/users.csv"
)) {
  console.log(user);
}
```

Логіка вибору формату відсутня: кожен формат має власний клас читання та парсингу.

## Реалізовані ітератори

### CsvIterator

- пропускає рядок заголовка;
- розбирає CSV-рядки;
- підтримує значення в лапках і подвоєні лапки;
- перетворює `id` на число.

### JsonIterator

- читає JSON-файл;
- перевіряє, що кореневе значення є масивом;
- створює об’єкти `UserData`.

### XmlIterator

- використовує `fast-xml-parser`;
- читає елементи `<user>`;
- підтримує один або декілька записів;
- ігнорує XML-коментар із timestamp;
- перетворює `id` на число.

## Встановлення

```bash
npm install
```

## Експорт даних

Запуск експортерів:

```bash
npm start
```

або:

```bash
npx ts-node ./src/main.ts
```

Після запуску створюються:

```text
dist/users.csv
dist/users.json
dist/users.xml
```

Директорія `dist` генерується локально і не додається до Git.

## Приклад CSV

```csv
id,name,email,phone
5,Chelsey Dietrich,Lucio_Hettinger@annie.ca,(254)954-1289
10,Clementina DuBuque,Rey.Padberg@karina.biz,024-648-3804
3,Clementine Bauch,Nathan@yesenia.net,1-463-123-4447
```

## Приклад JSON

```json
[
  {
    "id": 5,
    "name": "Chelsey Dietrich",
    "email": "Lucio_Hettinger@annie.ca",
    "phone": "(254)954-1289"
  },
  {
    "id": 10,
    "name": "Clementina DuBuque",
    "email": "Rey.Padberg@karina.biz",
    "phone": "024-648-3804"
  }
]
```

## Приклад XML

```xml
<?xml version="1.0" encoding="UTF-8"?>
<users>
  <user>
    <id>5</id>
    <name>Chelsey Dietrich</name>
    <email>Lucio_Hettinger@annie.ca</email>
    <phone>(254)954-1289</phone>
  </user>
</users>
<!-- Експорт згенеровано: 2026-08-26T04:09:34.703Z -->
```

Фактичне значення timestamp залежить від часу запуску.

## Запуск ітераторів

Перед запуском ітераторів спочатку потрібно створити файли:

```bash
npm start
```

Після цього:

```bash
npm run iterate
```

або:

```bash
npx ts-node ./src/main-iterate.ts
```

## Приклад результату ітерації

```text
--- CSV ---
{
  id: 5,
  name: 'Chelsey Dietrich',
  email: 'Lucio_Hettinger@annie.ca',
  phone: '(254)954-1289'
}
{
  id: 10,
  name: 'Clementina DuBuque',
  email: 'Rey.Padberg@karina.biz',
  phone: '024-648-3804'
}

--- JSON ---
{
  id: 5,
  name: 'Chelsey Dietrich',
  email: 'Lucio_Hettinger@annie.ca',
  phone: '(254)954-1289'
}

--- XML ---
{
  id: 5,
  name: 'Chelsey Dietrich',
  email: 'Lucio_Hettinger@annie.ca',
  phone: '(254)954-1289'
}
```

Кожна секція містить 10 користувачів у тому самому відсортованому порядку.

## Додавання нового формату експорту

Щоб додати новий формат:

1. Створити новий клас у `src/exporters/`.
2. Успадкувати його від `DataExporter`.
3. Реалізувати `render()`.
4. Реалізувати `save()`.
5. За потреби перевизначити `beforeRender()` або `afterRender()`.
6. Додати новий експортер до масиву в `main.ts`.

Приклад структури нового експортера:

```ts
import { DataExporter } from "./DataExporter";

export class CustomExporter
  extends DataExporter
{
  protected render(): string {
    return "";
  }

  protected save(): void {
    // Save this.result to a file.
  }
}
```

Базовий шаблонний метод змінювати не потрібно.

Для обходу створеного формату можна додати окремий клас у `src/iterators/`, який реалізує `Iterable<UserData>`.

## Перевірка типів

```bash
npm test
```

або:

```bash
npm run check
```

## Компіляція

```bash
npm run build
```

## Використані технології

- Node.js;
- TypeScript 5.9.3;
- ts-node;
- node-fetch;
- fast-xml-parser;
- Template Method;
- Iterator.