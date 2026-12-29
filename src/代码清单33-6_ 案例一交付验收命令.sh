cd lab/ch33/summary-delivery-check
npx vitest run src/app/summary-metrics.spec.ts src/app/summary-table.spec.ts
npx tsc -p tsconfig.app.json --noEmit
npx ng build