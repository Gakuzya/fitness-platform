const { getDB } = require('../config/database');

class DataModel {
    static async addWeight(userId, weight) {
        const db = await getDB();
        const date = new Date().toISOString();
        await db.run('INSERT INTO weight_history (user_id, weight, date) VALUES (?, ?, ?)', [userId, weight, date]);
    }

    static async getWeightHistory(userId) {
        const db = await getDB();
        return db.all('SELECT weight, date FROM weight_history WHERE user_id = ? ORDER BY date ASC', [userId]);
    }

    static async getTips() {
        const db = await getDB();
        return db.all('SELECT * FROM tips');
    }

    static async search(query) {
        const db = await getDB();
        const qs = `%${query}%`;
        const posts = await db.all('SELECT * FROM forum_posts WHERE content LIKE ?', [qs]);
        const tips = await db.all('SELECT * FROM tips WHERE title LIKE ? OR content LIKE ?', [qs, qs]);
        return { posts, tips };
    }

    // Тренировки
    static async getWorkouts(userId) {
        const db = await getDB();
        return db.all('SELECT * FROM workouts WHERE user_id = ?', [userId]);
    }
    static async addWorkout(userId, title, duration, calories) {
        const db = await getDB();
        const date = new Date().toISOString();
        const res = await db.run('INSERT INTO workouts (user_id, title, duration, calories, date) VALUES (?, ?, ?, ?, ?)', [userId, title, duration, calories, date]);
        return { id: res.lastID, title, duration, calories, date };
    }
    static async deleteWorkout(id, userId) {
        const db = await getDB();
        await db.run('DELETE FROM workouts WHERE id = ? AND user_id = ?', [id, userId]);
    }

    // Питание
    static async getMeals(userId) {
        const db = await getDB();
        return db.all('SELECT * FROM meals WHERE user_id = ?', [userId]);
    }
    static async addMeal(userId, name, type, calories) {
        const db = await getDB();
        const date = new Date().toISOString();
        const res = await db.run('INSERT INTO meals (user_id, name, type, calories, date) VALUES (?, ?, ?, ?, ?)', [userId, name, type, calories, date]);
        return { id: res.lastID, name, type, calories, date };
    }
    static async deleteMeal(id, userId) {
        const db = await getDB();
        await db.run('DELETE FROM meals WHERE id = ? AND user_id = ?', [id, userId]);
    }
}

module.exports = DataModel;
