import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createInitialDatabase } from './seed';
import { PondokDatabase } from './types';

const WORKSPACE_DB_PATH = path.join(process.cwd(), 'data', 'pondok-db.json');
const TMP_DB_PATH = path.join(os.tmpdir(), 'pondokdigital-db.json');

let memoryDb: PondokDatabase | null = null;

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

  // Prefer writable /tmp copy if present (e.g. serverless), else bundled workspace JSON, else seed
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
  const serialized = JSON.stringify(data, null, 2);

  // Try workspace path first (local dev); fall back to /tmp on read-only serverless (Vercel)
  try {
    await fs.mkdir(path.dirname(WORKSPACE_DB_PATH), { recursive: true });
    await fs.writeFile(WORKSPACE_DB_PATH, serialized, 'utf-8');
    return;
  } catch {
    // Expected on read-only deployment filesystems (EROFS)
  }

  try {
    await fs.writeFile(TMP_DB_PATH, serialized, 'utf-8');
  } catch {
    // Keep memoryDb even if filesystem is completely non-writable
  }
}
