# Warranty Keeper

A mobile app for Android and iPhone that keeps bills and warranties. Add a product, photograph the bill, and get a reminder before the warranty ends. It works offline, and your data stays in the app unless you export it. Android backup is turned off; on iPhone, iCloud backup may still copy app data.

## Features

- Products with price, purchase date, warranty length, notes and up to 5 bill photos
- Active, Ending Soon and Expired status, with search and filters
- Reminders at 9:00 AM, 30 and 7 days before the expiry date
- Export and import of product details as JSON (photos are not included)
- Delete all data

## Run it

You need Node.js LTS.

```bash
npm install
npx expo start
```

To build and run on a device or emulator, use `npm run android` or `npm run ios` (iOS needs a Mac).

Before committing, run the type check, lint and tests:

```bash
npm run check
```

## Folders

| Folder | Contents |
|---|---|
| `src/app` | Screens and navigation |
| `src/components` | Shared UI |
| `src/features` | Product, reminder and backup logic |
| `src/db` | Database, migrations and queries |
| `src/lib` | Dates, money, errors, and wrappers for files and notifications |
| `__tests__` | Tests |

Screens call `features`, and `features` calls `db`. Screens never use SQL.

## Main decisions

- **Dates** are stored as `YYYY-MM-DD`. A warranty is valid until the end of its expiry date.
- **Prices** are stored as whole cents.
- **Photos** are copied into the app's document folder. Only the file name is saved, because the full path can change after an update.
- **Reminders** are local. Only the next 60 are scheduled (iPhone keeps at most 64), and they are refreshed when the app opens.
- **Import** checks the whole file first, then adds everything in one transaction. A product is skipped only if all its exported details match a saved one (name and brand ignore capital letters).
- **Database changes** use numbered migrations. Never edit an old migration; add a new one.
