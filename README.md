# FamilyHub

FamilyHub is a modern family organizer built with **Expo**, **React Native**, **TypeScript** and **Supabase**. It helps your family coordinate tasks, events, devotionals, budgeting, meals and chat in one place. An optional AI assistant provides intelligent planning and suggestions, and a mock mode means the app runs even without an AI key.

This repository contains everything needed to run the app locally: the Expo client, database migrations, Supabase edge functions, seed scripts, and basic tests. The aim is to provide a solid foundation that you can extend for your own family.

## Features

- **Tasks & Lists** – create todos, shopping lists, packing lists and custom lists; assign tasks to family members; receive due notifications.
- **Calendar** – month, week and agenda views; schedule events with reminders; AI can suggest times and create tasks from natural language.
- **Devotionals** – browse a feed of devotionals and generate new ones with AI; save daily cards with verses and notes.
- **Budgeting** – track income and expenses, categorize transactions, import CSV data and get AI‐powered recommendations.
- **Meals & Shopping** – plan a weekly meal schedule, store recipes, automatically generate shopping lists and create meal plans with AI.
- **Chat** – realtime family chat channel with text and attachments; slash commands call the AI (e.g. `/plan week`).
- **AI Helpers** – an edge function proxies to your AI provider for generating tasks, budgets, meals and devotionals. When `AI_API_KEY` is missing the app falls back to deterministic sample data.

## Getting started

### Prerequisites

You should have the following installed:

- [Node.js](https://nodejs.org/) (18 or later)
- [pnpm](https://pnpm.io/) or Yarn or npm
- [Expo CLI](https://docs.expo.dev/get-started/installation/) (`npm install -g expo-cli`)
- [Supabase CLI](https://supabase.com/docs/guides/cli) (for running the local database and functions)

### Setup

1. **Clone and install dependencies**

   ```sh
   git clone https://example.com/familyhub.git
   cd familyhub
   pnpm install
   ```

2. **Configure environment variables**

   Copy the example env and fill in the required values:

   ```sh
   cp .env.example .env
   # edit .env and supply your Supabase URL and anon key
   # to enable mock AI responses leave AI_API_KEY empty
   ```

3. **Start Supabase locally**

   Use the Supabase CLI to start a local PostgreSQL and API instance. This will create a `.supabase` folder and apply the migrations automatically.

   ```sh
   supabase init
   supabase start
   ```

   Alternatively you can link to an existing hosted project with `supabase link --project-id <id>` and run `supabase db push`.

4. **Apply migrations & seed data**

   The schema is defined in `supabase/migrations/0001_init.sql`. When Supabase starts it applies migrations automatically. To populate sample data run:

   ```sh
   pnpm tsx scripts/seed.ts
   ```

5. **Run the app**

   Start the Expo development server:

   ```sh
   pnpm dev
   ```

   Then open the Expo Go app on your iOS or Android device, or use an emulator/simulator. You can also build a development client with `expo prebuild` and run it natively.

### Generating types

Supabase can generate TypeScript types for your database:

```sh
supabase gen types typescript --local --schema public > src/types/supabase.ts
```

### AI provider

The AI assistant is implemented as a Supabase **edge function** (`supabase/functions/ai/index.ts`). It accepts actions such as `generateDevotion`, `planTasks`, `budgetCoach`, `mealPlanner` and `naturalRouter` and returns structured JSON defined by Zod schemas. If `AI_API_KEY` is missing the function returns deterministic fixtures so the app can be used without an AI provider. To integrate your own provider set `AI_API_BASE` and `AI_API_KEY` in your `.env`.

### Push notifications

Push tokens are stored in the `push_tokens` table. The `notify` edge function accepts a list of `userIds` or a `familyId` and a message payload and sends push notifications via Expo’s Push API. On the client the `registerForPushNotificationsAsync` helper in `src/lib/notifications.ts` registers the device and saves the token to Supabase.

### CSV import

The script `scripts/import_budget_csv.ts` demonstrates how to parse a CSV file of budget transactions and call the AI coach. You can run it with:

```sh
pnpm tsx scripts/import_budget_csv.ts sample.csv
```

### Testing

Unit tests use [Vitest](https://vitest.dev/). Run them with:

```sh
pnpm test
```

E2E tests use [Detox](https://wix.github.io/Detox/docs/). The minimal configuration and a simple test are provided in `tests/e2e`. To run, make sure you have an Android emulator or iOS simulator configured and run:

```sh
pnpm e2e
```

## Switching providers

Supabase is the default backend. You can adapt the data layer to other services (e.g. Firebase) by replacing the client in `src/lib/supabase.ts` and updating the service modules under `src/services/`. An outline of the necessary adapters is provided in comments in those files.

## Contributing

This repository is a starting point. Contributions to improve the UI, add features or fix bugs are welcome. Please open an issue or submit a pull request.

---

FamilyHub is released under the MIT license. Enjoy organizing life together!