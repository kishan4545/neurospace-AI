import { pgTable, text, timestamp, jsonb } from "drizzle-orm/pg-core";

// ---------------------------------------------------------------------------
// NeuraScope AI: knowledge documents, inference results and ML experiments
// ---------------------------------------------------------------------------
export const aiDocuments = pgTable("ai_documents", {
  id: text("id").primaryKey(),
  slug: text("slug").unique().notNull(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  content: text("content").notNull(),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const aiAnalyses = pgTable("ai_analyses", {
  id: text("id").primaryKey(),
  sessionKey: text("session_key").notNull(),
  mode: text("mode").notNull().default("all"),
  inputText: text("input_text").notNull(),
  result: jsonb("result").$type<unknown>().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const aiExperiments = pgTable("ai_experiments", {
  id: text("id").primaryKey(),
  sessionKey: text("session_key").notNull(),
  name: text("name").notNull(),
  kind: text("kind").notNull(),
  config: jsonb("config").$type<unknown>().notNull().default({}),
  metrics: jsonb("metrics").$type<unknown>().notNull().default({}),
  status: text("status").notNull().default("completed"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const aiDatasetExamples = pgTable("ai_dataset_examples", {
  id: text("id").primaryKey(),
  text: text("text").notNull(),
  label: text("label").notNull(),
  source: text("source").notNull().default("user"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
