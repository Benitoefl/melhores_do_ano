import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { VotesMap } from '../shared/config.js';
import type { BallotRecord } from '../shared/results.js';
import type { StorageAdapter } from '../shared/storage.js';

export function createSqliteAdapter(): StorageAdapter {
  const dataDir = path.resolve(process.env.DATA_DIR || './data');
  fs.mkdirSync(dataDir, { recursive: true });
  const dbPath = path.join(dataDir, 'votes.db');
  const db = new DatabaseSync(dbPath);

  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS ballots (
      id TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      user_agent TEXT,
      votes_json TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
  db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)').run(
    'voting_open',
    'true'
  );

  return {
    async isVotingOpen() {
      const row = db
        .prepare('SELECT value FROM settings WHERE key = ?')
        .get('voting_open') as { value: string } | undefined;
      return row ? row.value !== 'false' : true;
    },
    async setVotingOpen(open: boolean) {
      db.prepare(
        'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
      ).run('voting_open', open ? 'true' : 'false');
    },
    async insertBallot(votes: VotesMap, userAgent?: string): Promise<BallotRecord> {
      const id = crypto.randomUUID();
      const createdAt = new Date().toISOString();
      db.prepare(
        'INSERT INTO ballots (id, created_at, user_agent, votes_json) VALUES (?, ?, ?, ?)'
      ).run(id, createdAt, userAgent?.slice(0, 250) ?? null, JSON.stringify(votes));
      return { id, createdAt, votes };
    },
    async listBallots(): Promise<BallotRecord[]> {
      const rows = db
        .prepare('SELECT id, created_at, votes_json FROM ballots ORDER BY created_at ASC')
        .all() as Array<{ id: string; created_at: string; votes_json: string }>;
      return rows.map((row) => ({
        id: row.id,
        createdAt: row.created_at,
        votes: JSON.parse(row.votes_json) as VotesMap,
      }));
    },
    async deleteBallot(id: string): Promise<boolean> {
      const result = db.prepare('DELETE FROM ballots WHERE id = ?').run(id);
      return Number(result.changes ?? 0) > 0;
    },
    async clearBallots(): Promise<number> {
      const result = db.prepare('DELETE FROM ballots').run();
      return Number(result.changes ?? 0);
    },
  };
}
