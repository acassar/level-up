# Repères pour travailler sur ce dépôt

- Lire le README (règles, architecture) avant de coder.
- pnpm monorepo : `apps/api` (NestJS 12, ESM : imports relatifs en `.js`), `apps/web` (Vue 3), `packages/shared` (à builder avant le reste).
- Les règles du jeu sont dans `packages/shared/src/rules.ts`, pures et testées. Rien de ce qui en découle (XP, niveaux, séries, paliers) n'est enregistré.
- Avant de pousser : `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build`.
- Schéma modifié → `pnpm --filter @levelup/api db:generate` et versionner la migration.
- Textes de l'interface en français, tutoiement.
