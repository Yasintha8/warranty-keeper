# Warranty Keeper: Production Mobile App Plan

**Time:** each step takes about 3 to 4 hours
**You need:** a computer, Node.js LTS, Git, VS Code, an AI coding tool that can work inside your project folder, and a phone with the Expo Go app

## 1. What you are building

A mobile app for Android and iPhone that keeps bills and warranties. You take a photo of the bill, add the warranty period, and the app reminds you before the warranty ends.

The main goal is to learn **how to build a production-level app with AI**, from specification to release-ready code. The app itself is simple, so you can focus on quality.

**What makes it production-level**
- Clear requirements before code
- Separate layers: screens, logic and database
- Automatic tests for important rules
- Safe database updates, so users never lose data
- Every screen handles loading, empty and error
- Privacy, accessibility and good performance
- Code review for every change, including code from AI

| Build now | Add later |
|---|---|
| Add products with bill photos | Cloud sync and login |
| Warranty status and search | Reading bill text from photos |
| Reminders on the phone | Family sharing |
| Export and import details | Photos inside the backup |
| Works fully offline | Sinhala and Tamil |

## 2. App screens

1. **Home:** counts for Active, Ending Soon and Expired, search, filters, and a product list with the nearest expiry first
2. **Add / Edit Product:** name, brand, shop, price (optional), purchase date, warranty in months, notes, and up to 5 photos
3. **Product Details:** all details, days left, photos in full size, Edit and Delete
4. **Settings:** reminders on or off, export, import, delete all data, privacy text, app version

## 3. App rules

1. **Expiry date** = purchase date + warranty months. If that day doesn't exist, use the last day of the month.
2. The warranty is valid until the end of the expiry date.
3. **Status:** Expired if today is after the expiry date. Ending Soon if 0 to 30 days are left. All others are Active.
4. Purchase date can't be in the future. Warranty is a whole number from 1 to 120 months.
5. Reminders come at 9:00 AM, 30 days and 7 days before the expiry date. Don't schedule times that have passed.
6. Editing or deleting a product updates or cancels its reminders.
7. iPhone allows only 64 waiting notifications for each app. Schedule only the next 60, and refresh them when the app opens.
8. Ask for camera and notification permission only when they are needed. The app must still work if the user says no.
9. Deleting a product also deletes its photo files.
10. Save prices as whole cents, not decimals.
11. No data leaves the phone, unless the user exports it.

**Test values**

| Purchase date | Months | Expiry date |
|---|---|---|
| 2027-01-15 | 12 | 2028-01-15 |
| 2027-01-31 | 1 | 2027-02-28 |
| 2028-02-29 | 12 | 2029-02-28 |

For the first one, reminders come on 2027-12-16 and 2028-01-08.

## 4. Technical plan

| Part | Choice |
|---|---|
| Framework | Expo with React Native and TypeScript (strict mode) |
| Navigation | Expo Router |
| Database | expo-sqlite |
| Photos | expo-image-picker and expo-file-system |
| Reminders | expo-notifications, local only |
| Dates | date-fns |
| Tests | Jest with jest-expo, and React Native Testing Library |
| Quality | ESLint, TypeScript check, Git |

Install Expo packages with `npx expo install`, so the versions match.

```
src/
  app/          screens and navigation only
  components/   shared UI
  features/     product and reminder logic, no UI
  db/           database, migrations and queries
  lib/          dates, money and errors
```

**Layer rule:** screens call `features`, and `features` calls `db`. Screens never use SQL.

**Database**

| Table | Fields |
|---|---|
| products | id, name, brand, shop, price_cents, purchase_date, warranty_months, expiry_date, notes, created_at, updated_at |
| photos | id, product_id, file_name, created_at |
| settings | key, value |

- Save dates as `YYYY-MM-DD`
- Save only the photo file name, not the full path, because the path can change after an app update
- Use numbered migrations with `PRAGMA user_version`. Never change an old migration. Add a new one.

**Design:** main `#0F766E`, Ending Soon `#B45309`, Expired `#B3261E`. Support light and dark mode, and large system text.

## 5. How to work with AI like a professional

1. **Plan first.** Ask for a plan, read it, then allow the code.
2. **Small tasks.** One feature at a time, not the full app in one prompt.
3. **Rules file.** Keep your project rules in `AGENTS.md`, and add a rule when AI repeats a mistake.
4. **Tests decide.** Don't accept "it works". Run the tests, type check and lint yourself.
5. **Read every change.** If you can't explain it, don't commit it.
6. **Commit often,** with clear messages. If something goes wrong, go back.
7. **New chat for a new task.** Give it this plan and only the files it needs.

---

## Step 1: Set up the project

```
npx create-expo-app@latest warranty-keeper
cd warranty-keeper
npm run reset-project
npx expo start
```

Copy this plan into the project as `PLAN.md`. Then send:

```
Read PLAN.md and look at the project. Don't write feature code yet.

1. Tell me anything in the plan that is unclear, risky or not supported by the installed Expo version. Check the official documentation.
2. Add project rules to AGENTS.md, using sections 3, 4 and 5 of the plan. Keep the useful text that is already there.
3. Set up the folders, TypeScript strict mode, ESLint and Jest.
4. Add npm scripts: "typecheck", "lint", "test", and "check" that runs all three.
5. Add one small test to prove that the setup works.

Show me your plan first, and wait for my approval.
```

**Check:** the app opens on your phone, and `npm run check` passes. Make your first commit.

**Learn it:** why do we decide the folders and rules before writing features?

## Step 2: Rules, database and tests

```
Build only the logic and database from PLAN.md. No screens yet. Show me your plan first, and wait for my approval.

1. Write the tests first for: expiry date, status, days left, reminder dates, money and form validation. Use the test values in section 3, and add edge cases: today is the expiry date, exactly 30 days left, 31 days left, and one day after expiry.
2. Write the functions until the tests pass. Pass "today" into the functions, so tests don't depend on the real date.
3. Create the database, migration number 1 and the queries. Use transactions and safe parameters, and turn on foreign keys.
4. Handle errors in one clear way. Don't hide errors.

Don't change a test only to make it pass.
```

**Check:** break the expiry date function on purpose. A test must fail. Then fix it and commit.

**Learn it:** what is a migration? What happens to users' data if you change the database without one?

## Step 3: Screens

Send this one time for each screen in section 2, in this order: Add / Edit Product, Home, Product Details.

```
Build the [screen name] screen from PLAN.md, without photos and reminders. Show me your plan first, and wait for my approval.

- Follow the layer rule. No SQL or business rules in the screen.
- Handle loading, empty, error and success.
- Show validation messages next to each field, and don't lose what the user typed.
- Stop double saving. Ask before deleting, or before leaving with unsaved changes.
- Use a fast list for many products.
- Add accessibility labels, and touch areas of at least 48.
- Add tests for the most important user actions.
```

**Check:** test on a real phone, in dark mode and with large text. Add 5 products and restart the app. Everything must still be there. Commit after each screen.

**Learn it:** choose one component and explain when and why it renders again.

## Step 4: Photos and reminders

```
Add photos from PLAN.md. Show me your plan first, and wait for my approval.

- Camera or gallery, maximum 5 photos for each product.
- Make photos smaller, and copy them into the app's own document folder.
- Save the file and database record safely. If one fails, clean up the other.
- Handle permission refused, camera cancelled and missing files.
```

After testing and committing, send:

```
Now, add reminders from PLAN.md, following rules 5 to 8 in section 3. Show me your plan first, and wait for my approval.

- Keep the reminder calculation separate from the notification library, and test it.
- Create the Android notification channel.
- Tapping a reminder opens the correct product.
- For development only, add a button that sends a test reminder after 10 seconds. It must not show in the release version.
```

**Check**
- Refuse both permissions. The app must still work.
- The test reminder arrives and opens the correct product
- Delete a product. Its photos and reminders must be removed.

**Learn it:** why is it better to ask for permission only when the user needs the feature?

## Step 5: Settings and data safety

```
Build the Settings screen from PLAN.md. Show me your plan first, and wait for my approval.

1. Export product details as a JSON file with a version number, using the phone's share screen. Say clearly that photos are not included.
2. Import: check the full file first, show how many products will be added, then add them in one transaction. If anything is wrong, change nothing. Skip products that already exist.
3. Delete all data, with a strong warning. Also remove photos and reminders.
4. A short privacy text that matches what the app really does.
5. An error screen, so the app doesn't close suddenly when something unexpected happens.
6. Tests for import with good, broken and duplicate data.
```

**Check:** export, delete all data, then import. All details must come back. Then try to import a wrong file.

**Learn it:** why does the export file need a version number?

## Step 6: Review and get release-ready

Use a **new chat**, so the review is independent.

```
You are a senior mobile engineer reviewing this app before release. Read PLAN.md and the code. Don't change anything yet.

Check: every rule in section 3, data loss risks, migrations, date mistakes, memory and performance with 500 products, permissions, privacy, accessibility, unused packages, missing tests and security.

Give me a table: problem, file, how serious it is, and how to prove it. Report only problems you can show in the code.
```

Then send this for each important problem:

```
Fix problem [number]. First write a test that shows the problem, if possible. Then make the smallest fix. Don't change other parts.
```

**Release-ready checklist**
- [ ] `npm run check` passes, and `npx expo-doctor` shows no important problems
- [ ] Tested on a real phone, offline, and with 500 test products
- [ ] Tested on a small screen, in dark mode and with large text
- [ ] App name, icon, splash screen and version number are ready
- [ ] No test buttons, secret keys or private data in the code
- [ ] README explains the app, how to run it, the folders and the main decisions
- [ ] 3 people used it, and you fixed the most important problem they found
- [ ] You can explain every layer without AI

When everything is ticked, send PRASAD D. the README, a few screenshots and a short screen recording. He will help with the next step.

---

## Fix a problem

```
There is a problem. What I did: [write here]. What I expected: [write here]. What happened: [write here]. Phone and version: [write here]. Full error: [paste here].

Don't guess. Find the real cause and show me the proof first. Then suggest the smallest fix, and wait for my approval.
```

If two fixes don't work, go back to your last good commit and start a new chat with a clear description.
