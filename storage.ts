import { db } from "./db";
import {
  sessions,
  type InsertSession,
  type Session,
} from "@shared/schema";

export interface IStorage {
  createSession(session: InsertSession): Promise<Session>;
  getSessions(): Promise<Session[]>;
}

export class DatabaseStorage implements IStorage {
  async createSession(insertSession: InsertSession): Promise<Session> {
    const [session] = await db.insert(sessions).values(insertSession).returning();
    return session;
  }

  async getSessions(): Promise<Session[]> {
    return await db.select().from(sessions).orderBy(sessions.createdAt);
  }
}

export const storage = new DatabaseStorage();
