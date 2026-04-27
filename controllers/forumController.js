const ForumModel = require('../models/forumModel');
const UserModel = require('../models/userModel');

class ForumController {
    static async getPosts(req, res) {
        try {
            const posts = await ForumModel.getAllPosts();
            res.json(posts);
        } catch (err) {
            res.status(500).json({ error: 'Ошибка БД' });
        }
    }

    static async createPost(req, res) {
        try {
            const { content } = req.body;
            if (!content) return res.status(400).json({ error: 'Пустой пост' });
            
            await ForumModel.createPost(req.user.id, content);
            
            // Начисляем 10 XP за пост
            const rankInfo = await UserModel.addXP(req.user.id, 10);
            
            res.status(201).json({ message: 'Опубликовано', xp_info: rankInfo });
        } catch (err) {
            res.status(500).json({ error: 'Ошибка БД' });
        }
    }

    static async likePost(req, res) {
        try {
            const { postId } = req.params;
            await ForumModel.likePost(postId);
            // Дадим 1 XP за лайк
            await UserModel.addXP(req.user.id, 1);
            res.json({ message: 'Лайк засчитан' });
        } catch (err) {
            res.status(500).json({ error: 'Ошибка БД' });
        }
    }

    static async addComment(req, res) {
        try {
            const { postId } = req.params;
            const { content } = req.body;
            if (!content) return res.status(400).json({ error: 'Пустой коммент' });
            
            await ForumModel.addComment(req.user.id, postId, content);
            
            // 5 XP за комментарий
            await UserModel.addXP(req.user.id, 5);
            res.status(201).json({ message: 'Добавлен комментарий' });
        } catch (err) {
            res.status(500).json({ error: 'Ошибка БД' });
        }
    }
}

module.exports = ForumController;
