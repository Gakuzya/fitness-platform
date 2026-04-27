const { getDB } = require('../config/database');

class UserModel {
    static async findByEmail(email) {
        const db = await getDB();
        return db.get('SELECT * FROM users WHERE email = ?', [email]);
    }
    
    static async findById(id) {
        const db = await getDB();
        return db.get('SELECT id, name, email, goal, role, xp, rank FROM users WHERE id = ?', [id]);
    }

    static async create(name, email, password) {
        const db = await getDB();
        const res = await db.run('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, password]);
        return res.lastID;
    }

    static async addXP(userId, amount) {
        const db = await getDB();
        const user = await this.findById(userId);
        if (!user) return;
        
        const newXP = user.xp + amount;
        let newRank = 'Новичок';
        if (newXP > 500) newRank = 'Продвинутый';
        if (newXP > 1000) newRank = 'Эксперт';
        if (newXP > 5000) newRank = 'Легенда Фитнеса';

        await db.run('UPDATE users SET xp = ?, rank = ? WHERE id = ?', [newXP, newRank, userId]);
        return { xp: newXP, rank: newRank };
    }

    static async getAll() {
        const db = await getDB();
        return db.all('SELECT id, name, email, role, xp, rank FROM users');
    }

    static async updateRole(userId, newRole) {
        const db = await getDB();
        await db.run('UPDATE users SET role = ? WHERE id = ?', [newRole, userId]);
    }

    static async updateProfile(userId, name, email, goal) {
        const db = await getDB();
        await db.run('UPDATE users SET name = ?, email = ?, goal = ? WHERE id = ?', [name, email, goal, userId]);
    }

    static async deleteUser(userId) {
        const db = await getDB();
        await db.run('DELETE FROM users WHERE id = ?', [userId]);
    }
}

module.exports = UserModel;
