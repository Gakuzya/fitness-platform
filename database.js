const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');

// Инициализация базы данных
async function initializeDB() {
    const db = await open({
        filename: path.join(__dirname, 'database.sqlite'),
        driver: sqlite3.Database
    });

    // Включаем поддержку foreign keys
    await db.exec('PRAGMA foreign_keys = ON;');

    // Создаем таблицы, если их нет
    await db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            goal TEXT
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
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS support_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            message TEXT NOT NULL,
            date TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
        );
        
        CREATE TABLE IF NOT EXISTS tips (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            content TEXT NOT NULL
        );
    `);

    // Заполнение дефолтных советов (если таблица пуста)
    const count = await db.get('SELECT COUNT(*) as count FROM tips');
    if (count.count === 0) {
        await db.run("INSERT INTO tips (title, content) VALUES ('Пейте больше воды', 'Вода ускоряет метаболизм и помогает в восстановлении мышц.')");
        await db.run("INSERT INTO tips (title, content) VALUES ('Сон', '8 часов сна - залог успешных тренировок и сжигания жира.')");
        await db.run("INSERT INTO tips (title, content) VALUES ('Белок', 'Для роста мышц потребляйте 1.5 - 2 грамма белка на кг веса.')");
    }

    return db;
}

module.exports = {
    initializeDB
};
