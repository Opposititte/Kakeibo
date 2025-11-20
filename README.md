## House Wage

Mobile-first budgeting application that tracks income, expenses, and allocation goals directly in the browser.

### Getting Started

```bash
npm install
npm run dev
```

### Environment Variables

Copy `.env.example` to `.env` and provide your Supabase project credentials:

```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
```

Use the same keys in your Vercel/Netlify project settings so authentication works in production.

For enabling cross-device persistence, follow the Supabase checklist in [`docs/supabase.md`](docs/supabase.md) and run the SQL in [`supabase/profile_documents.sql`](supabase/profile_documents.sql).

### Scripts

- `npm run dev` - start Vite dev server
- `npm run build` - build for production
- `npm run test` - run the Vitest suite
- `npm run lint` - lint TypeScript files

### Features

- Monthly balance tracking with carry-over and ending balance insights
- Automatic allocation to savings, investment, and pension buckets
- Interactive monthly and yearly reports with top-category highlights
- Bank and cash account tracking with inline balance updates
- Responsive UI optimized for mobile viewports

### Testing

```bash
npm run test
```

Vitest uses jsdom with testing-library matchers for component-level assertions.
