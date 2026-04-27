const { getDB } = require('../config/database');

class ForumModel {
    static async getAllPosts() {
        const db = await getDB();
        const posts = await db.all(`
            SELECT fp.id, fp.content, fp.date, fp.likes, u.name as user_name, u.rank 
            FROM forum_posts fp
            JOIN users u ON fp.user_id = u.id
            ORDER BY fp.id DESC
        `);
        
        // Получаем комментарии для каждого поста
        for (let post of posts) {
            post.comments = await db.all(`
                SELECT c.id, c.content, c.date, u.name as user_name, u.rank
                FROM forum_comments c
                JOIN users u ON c.user_id = u.id
                WHERE c.post_id = ?
                ORDER BY c.id ASC
            `, [post.id]);
        }
        return posts;
    }

    static async createPost(userId, content) {
        const db = await getDB();
        const date = new Date().toISOString();
        await db.run('INSERT INTO forum_posts (user_id, content, date) VALUES (?, ?, ?)', [userId, content, date]);
    }

    static async addComment(userId, postId, content) {
        const db = await getDB();
        const date = new Date().toISOString();
        await db.run('INSERT INTO forum_comments (post_id, user_id, content, date) VALUES (?, ?, ?, ?)', [postId, userId, content, date]);
    }

    static async likePost(postId) {
        const db = await getDB();
        await db.run('UPDATE forum_posts SET likes = likes + 1 WHERE id = ?', [postId]);
    }
}

module.exports = ForumModel;
