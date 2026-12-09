import { app } from 'electron';
import path from 'node:path';
import Database from 'better-sqlite3';

/**
 * Teste de fumaça do SQLite: abre biblioteca.db na pasta de dados do usuário,
 * cria uma tabela, grava e lê uma linha.
 * Temporário: será substituído pelo executor de migrações (schema.sql).
 */
export function runSqliteSmokeTest(): void {
  const dbPath = path.join(app.getPath('userData'), 'biblioteca.db');
  const db = new Database(dbPath);
  try {
    db.pragma('foreign_keys = ON');
    db.exec(`CREATE TABLE IF NOT EXISTS smoke_test (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mensagem TEXT NOT NULL,
      criado_em TEXT NOT NULL DEFAULT (datetime('now','localtime'))
    )`);
    const { lastInsertRowid } = db
      .prepare('INSERT INTO smoke_test (mensagem) VALUES (?)')
      .run('SQLite funcionando');
    const linha = db
      .prepare('SELECT id, mensagem, criado_em FROM smoke_test WHERE id = ?')
      .get(lastInsertRowid);
    console.log('[smoke-test] banco:', dbPath);
    console.log('[smoke-test] linha lida:', linha);
  } finally {
    db.close();
  }
}
