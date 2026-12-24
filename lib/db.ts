import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { neon } from '@neondatabase/serverless';
import { createInitialDatabase } from './seed';
import { PondokDatabase } from './types';

const WORKSPACE_DB_PATH = path.join(process.cwd(), 'data', 'pondok-db.json');
const TMP_DB_PATH = path.join(os.tmpdir(), 'pondokdigital-db.json');

let memoryDb: PondokDatabase | null = null;
let tableReady = false;

function getDatabaseUrl(): string | null {
  const url = process.env.DATABASE_URL?.trim();
  if (!url || url.includes('USER:PASSWORD@HOST')) return null;
  return url;
}

async function ensureNeonTable(dbUrl: string) {
  if (tableReady) return;
  const sql = neon(dbUrl);
  await sql`
    CREATE TABLE IF NOT EXISTS pondok_state (
      id TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  tableReady = true;
}

async function tryReadJson(filePath: string): Promise<PondokDatabase | null> {
  try {
    const raw = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(raw) as PondokDatabase;
  } catch {
    return null;
  }
}

export async function readDb(): Promise<PondokDatabase> {
  if (memoryDb) {
    return memoryDb;
  }

  const dbUrl = getDatabaseUrl();
  if (dbUrl) {
    try {
      const sql = neon(dbUrl);
      await ensureNeonTable(dbUrl);
      const rows = (await sql`
        SELECT data FROM pondok_state WHERE id = 'main' LIMIT 1
      `) as { data: PondokDatabase }[];
      if (rows.length > 0 && rows[0]?.data) {
        memoryDb = rows[0].data;
        return memoryDb;
      }
      // Seed Neon from local workspace JSON or initial seed
      const seedData = (await tryReadJson(WORKSPACE_DB_PATH)) ?? createInitialDatabase();
      await writeDb(seedData);
      return seedData;
    } catch (err) {
      console.error('Neon readDb error, falling back to local storage:', err);
    }
  }

  const fromTmp = await tryReadJson(TMP_DB_PATH);
  if (fromTmp) {
    memoryDb = fromTmp;
    return memoryDb;
  }

  const fromWorkspace = await tryReadJson(WORKSPACE_DB_PATH);
  if (fromWorkspace) {
    memoryDb = fromWorkspace;
    return memoryDb;
  }

  const initial = createInitialDatabase();
  await writeDb(initial);
  return initial;
}

export async function writeDb(data: PondokDatabase): Promise<void> {
  memoryDb = data;
  const serialized = JSON.stringify(data);

  const dbUrl = getDatabaseUrl();
  if (dbUrl) {
    try {
      const sql = neon(dbUrl);
      await ensureNeonTable(dbUrl);
      await sql`
        INSERT INTO pondok_state (id, data, updated_at)
        VALUES ('main', ${serialized}::jsonb, NOW())
        ON CONFLICT (id) DO UPDATE
        SET data = EXCLUDED.data, updated_at = NOW()
      `;
      return;
    } catch (err) {
      console.error('Neon writeDb error, falling back to local storage:', err);
    }
  }

  const pretty = JSON.stringify(data, null, 2);
  try {
    await fs.mkdir(path.dirname(WORKSPACE_DB_PATH), { recursive: true });
    await fs.writeFile(WORKSPACE_DB_PATH, pretty, 'utf-8');
    return;
  } catch {
    // Expected on read-only deployment filesystems (EROFS)
  }

  try {
    await fs.writeFile(TMP_DB_PATH, pretty, 'utf-8');
  } catch {
    // Keep memoryDb even if filesystem is completely non-writable
  }
}
