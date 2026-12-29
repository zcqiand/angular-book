npx orval --config orval.config.ts
npx tsc --noEmit -p tsconfig.app.json
npx ng build
npx vitest run src/app/features/contracts