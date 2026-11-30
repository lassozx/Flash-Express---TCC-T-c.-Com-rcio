import { DatabaseSync } from 'node:sqlite';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const folder = fileURLToPath(new URL('../database/', import.meta.url));
export function openDatabase(path = process.env.DB_PATH || resolve(folder, 'flash-express.db')) {
    if (path !== ':memory:')
        mkdirSync(dirname(resolve(path)), { recursive: true });
    const db = new DatabaseSync(path);
    db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 3000; PRAGMA journal_mode = WAL;');
    db.exec(readFileSync(resolve(folder, 'schema.sql'), 'utf8'));
    db.exec(readFileSync(resolve(folder, 'seed.sql'), 'utf8'));
    return db;
}
