# Contributing to OrgStudio

Thank you for helping make **OrgStudio** the best open-source organization design board for teams worldwide!

## Ways to Contribute

### 1. Add a New Country or Industry Template (Most Wanted!)
We welcome templates for Healthcare/Hospitals, Law Firms, Consulting Matrix orgs, Startups, Retail Chains, Korean Chaebols, Manufacturing Plants, and more.

1. Copy an existing template in `src/templates/` (e.g., `src/templates/us-enterprise.ts`).
2. Define its `levels`, `ranks`, `categories`, `customFields`, `rules`, and 100% synthetic `sampleData`.
3. Register it in `src/templates/index.ts`.
4. Run `npm test` — `tests/templates.test.ts` automatically validates your template structure, headcount aggregation, and rules.
5. Open a Pull Request!

See [`docs/TEMPLATE_SCHEMA.md`](./docs/TEMPLATE_SCHEMA.md) for the complete schema.

### 2. Add a New UI Language (`src/i18n/`)
1. Copy `src/i18n/en.json` to `src/i18n/<lang>.json` (e.g., `ko.json`, `de.json`, `fr.json`).
2. Translate all keys and wire the locale in `src/i18n/index.ts` and `src/components/TopBar.tsx`.

### 3. Improve the Canvas, Directory, or Resume Import Skill
```bash
npm install
npm run dev              # Live dev server
npm test                 # Run unit tests
npm run build            # Typecheck + production build
npm run build:singlefile # Verify offline single-file HTML bundle
```

Please keep all sample data strictly synthetic (no real personal information or proprietary company names).

Please follow our [code of conduct](CODE_OF_CONDUCT.md). Join [Discussions](https://github.com/aeioyu8/org-studio/discussions) for template ideas and usage questions. For vulnerabilities, follow the [security policy](SECURITY.md).
