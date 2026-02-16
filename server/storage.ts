import { db } from "./db";
import { searchHistory, type InsertSearchHistory, type SearchHistory } from "@shared/schema";

export interface IStorage {
  logSearch(search: InsertSearchHistory): Promise<SearchHistory>;
}

export class DatabaseStorage implements IStorage {
  async logSearch(search: InsertSearchHistory): Promise<SearchHistory> {
    const [entry] = await db.insert(searchHistory).values(search).returning();
    return entry;
  }
}

export const storage = new DatabaseStorage();
