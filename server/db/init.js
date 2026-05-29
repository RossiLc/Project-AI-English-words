const { getDb, saveDb } = require('./database')

// 初始化数据库表结构
async function initTables() {
  const db = await getDb()

  // 创建单词表
  db.run(`
    CREATE TABLE IF NOT EXISTS words (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      word            TEXT    NOT NULL UNIQUE,
      phonetic        TEXT    DEFAULT '',
      meaning         TEXT    NOT NULL,
      category        TEXT    DEFAULT '未分类',
      status          TEXT    DEFAULT 'unmastered',
      practice_count  INTEGER DEFAULT 0,
      error_count     INTEGER DEFAULT 0,
      mastery         REAL    DEFAULT 0.0,
      next_review_at  TEXT    DEFAULT (datetime('now')),
      created_at      TEXT    DEFAULT (datetime('now')),
      updated_at      TEXT    DEFAULT (datetime('now'))
    )
  `)

  // 创建练习记录表
  db.run(`
    CREATE TABLE IF NOT EXISTS practice_logs (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      word_id     INTEGER NOT NULL,
      mode        TEXT    NOT NULL,
      input       TEXT    DEFAULT '',
      is_correct  INTEGER NOT NULL DEFAULT 0,
      created_at  TEXT    DEFAULT (datetime('now'))
    )
  `)

  // 创建例句缓存表
  db.run(`
    CREATE TABLE IF NOT EXISTS example_sentences (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      word            TEXT    NOT NULL,
      source          TEXT    NOT NULL,
      text            TEXT    NOT NULL,
      translation     TEXT    DEFAULT '',
      created_at      TEXT    DEFAULT (datetime('now')),
      UNIQUE(word, source, text)
    )
  `)

  // 创建索引加速查询
  db.run('CREATE INDEX IF NOT EXISTS idx_words_category ON words(category)')
  db.run('CREATE INDEX IF NOT EXISTS idx_words_status ON words(status)')
  db.run('CREATE INDEX IF NOT EXISTS idx_words_next_review ON words(next_review_at)')
  db.run('CREATE INDEX IF NOT EXISTS idx_practice_logs_word ON practice_logs(word_id)')
  db.run('CREATE INDEX IF NOT EXISTS idx_example_sentences_word ON example_sentences(word)')

  saveDb(db)
  console.log('[数据库] 表结构初始化完成')
}

module.exports = { initTables }
