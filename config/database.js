const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');

let dbInstance = null;

async function getDB() {
    if (dbInstance) return dbInstance;

    dbInstance = await open({
        filename: path.join(__dirname, '..', 'database.sqlite'),
        driver: sqlite3.Database
    });

    await dbInstance.exec('PRAGMA foreign_keys = ON;');

    await dbInstance.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            goal TEXT,
            role TEXT DEFAULT 'user',
            xp INTEGER DEFAULT 0,
            rank TEXT DEFAULT 'Новичок'
        );

        CREATE TABLE IF NOT EXISTS workouts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            title TEXT NOT NULL,
            duration INTEGER NOT NULL,
            calories INTEGER NOT NULL,
            date TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS meals (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            name TEXT NOT NULL,
            type TEXT NOT NULL,
            calories INTEGER NOT NULL,
            date TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS forum_posts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            content TEXT NOT NULL,
            date TEXT NOT NULL,
            likes INTEGER DEFAULT 0,
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS forum_comments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            post_id INTEGER,
            user_id INTEGER,
            content TEXT NOT NULL,
            date TEXT NOT NULL,
            FOREIGN KEY (post_id) REFERENCES forum_posts (id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS weight_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            weight REAL NOT NULL,
            date TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS tips (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            content TEXT NOT NULL
        );
    `);

    // Пытаемся добавить новые столбцы к старым таблицам на всякий случай
    try { await dbInstance.exec("ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'user'"); } catch (e) {}
    try { await dbInstance.exec("ALTER TABLE users ADD COLUMN xp INTEGER DEFAULT 0"); } catch (e) {}
    try { await dbInstance.exec("ALTER TABLE users ADD COLUMN rank TEXT DEFAULT 'Новичок'"); } catch (e) {}
    try { await dbInstance.exec("ALTER TABLE forum_posts ADD COLUMN likes INTEGER DEFAULT 0"); } catch (e) {}

    // Добавляем дефолтные советы
    const tipsCount = await dbInstance.get('SELECT COUNT(*) as count FROM tips');
    if (tipsCount.count === 0) {
        await dbInstance.run("INSERT INTO tips (title, content) VALUES ('Вода', 'Питьевой баланс крайне важен!')");
        await dbInstance.run("INSERT INTO tips (title, content) VALUES ('Сон', 'Без сна не будет прогресса.')");
    }

    return dbInstance;
}

module.exports = { getDB };
