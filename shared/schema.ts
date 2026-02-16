import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// We might want to save search history later
export const searchHistory = pgTable("search_history", {
  id: serial("id").primaryKey(),
  ticker: text("ticker").notNull(),
  searchedAt: timestamp("searched_at").defaultNow(),
});

export const insertSearchHistorySchema = createInsertSchema(searchHistory).omit({ id: true, searchedAt: true });

export type InsertSearchHistory = z.infer<typeof insertSearchHistorySchema>;
export type SearchHistory = typeof searchHistory.$inferSelect;

// API Types based on User's Output Schema
export const analysisResponseSchema = z.object({
  ticker: z.string(),
  company_name: z.string(),
  current_price: z.number(),
  currency: z.string(),
  price_change_percent: z.string(),
  sentiment: z.enum(["Bullish", "Bearish", "Neutral"]),
  analysis_summary: z.string(),
  key_news_headlines: z.array(z.string()),
});

export type AnalysisResponse = z.infer<typeof analysisResponseSchema>;

export const analyzeRequestSchema = z.object({
  ticker: z.string().min(1),
});

export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>;
