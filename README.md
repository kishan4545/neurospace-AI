# NeuraScope AI

A machine-learning workbench built with Next.js, PostgreSQL and Drizzle ORM. No LLM or API key is used.

- **AI Studio**: rule-based sentiment, keywords, summaries and readability, plus document search using hashed token features
- **Neural Lab**: a small feed-forward network trained in the browser with backpropagation
- **Datasets**: editable labelled examples and a Naive Bayes classifier with holdout evaluation
- **Experiments**: saved runs with JSON export

The starter dataset has only 24 examples, so its accuracy scores are illustrative, not a benchmark.

## Run locally

1. `npm install`
2. Create `.env` with `DATABASE_URL=postgresql://user:password@localhost:5432/your_db`
3. Set the same URL in `drizzle.config.json`, then run `npx drizzle-kit push`
4. `npm run dev`

The API has no authentication: any visitor can add or delete dataset examples.
