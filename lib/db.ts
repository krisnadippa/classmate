import fs from 'node:fs/promises';
import path from 'node:path';
import { createInitialDatabase } from './seed';
import { PondokDatabase } from './types';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'pondok-db.json');

let memoryDb: PondokDatabase | null = null;

export async function readDb(): Promise<PondokDatabase> {
  if (memoryDb) {
    return memoryDb;
  }
  try {
    const raw = await fs.readFile(DB_PATH, 'utf-8');
    memoryDb = JSON.parse(raw) as PondokDatabase;
    return memoryDb;
  } catch {
    const initial = createInitialDatabase();
    await writeDb(initial);
    return initial;
  }
}

export async function writeDb(data: PondokDatabase): Promise<void> {
  memoryDb = data;
  await fs.mkdir(DB_DIR, { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}
