const UserModel = require('../models/userModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const JWT_SECRET = 'super-secret-key-for-fitness-app';

class AuthController {
    static async register(req, res) {
        const { name, email, password } = req.body;
        if (!name || !email || !password) return res.status(400).json({ error: 'Все поля обязательны' });
        
        try {
            const hashedPassword = await bcrypt.hash(password, 10);
            const userId = await UserModel.create(name, email, hashedPassword);
            const token = jwt.sign({ id: userId, email, name, role: 'user' }, JWT_SECRET, { expiresIn: '24h' });
            res.status(201).json({ token });
        } catch (err) {
            res.status(400).json({ error: 'Email уже используется или ошибка БД' });
        }
    }

    static async login(req, res) {
        const { email, password } = req.body;
        try {
            const user = await UserModel.findByEmail(email);
            if (!user) return res.status(400).json({ error: 'Пользователь не найден' });
            
            const valid = await bcrypt.compare(password, user.password);
            if (!valid) return res.status(400).json({ error: 'Неверный пароль' });
            
            const token = jwt.sign({ id: user.id, email: user.email, name: user.name, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
            res.json({ token });
        } catch (err) {
            res.status(500).json({ error: 'Ошибка сервера' });
        }
    }

    static async getUser(req, res) {
        try {
            const user = await UserModel.findById(req.user.id);
            if (!user) return res.status(404).json({ error: 'Не найдено' });
            res.json(user);
        } catch (err) {
            res.status(500).json({ error: 'Ошибка' });
        }
    }

    static async updateProfile(req, res) {
        try {
            const { name, email, goal } = req.body;
            if (!name || !email) return res.status(400).json({ error: 'Имя и Email обязательны' });
            
            await UserModel.updateProfile(req.user.id, name, email, goal);
            
            // Генерируем новый токен, так как данные изменились
            const newToken = jwt.sign({ id: req.user.id, email, name, role: req.user.role }, JWT_SECRET, { expiresIn: '24h' });
            res.json({ token: newToken, message: 'Профиль обновлен' });
        } catch (err) {
            res.status(500).json({ error: 'Ошибка при обновлении профиля или email уже занят' });
        }
    }

    static async deleteProfile(req, res) {
        try {
            await UserModel.deleteUser(req.user.id);
            res.json({ message: 'Аккаунт удален' });
        } catch (err) {
            res.status(500).json({ error: 'Ошибка при удалении' });
        }
    }

    static async getAllUsers(req, res) {
        try {
            const users = await UserModel.getAll();
            res.json(users);
        } catch (err) {
            res.status(500).json({ error: 'Ошибка' });
        }
    }

    static async toggleRole(req, res) {
        try {
            const { userId, role } = req.body;
            await UserModel.updateRole(userId, role);
            res.json({ message: 'Роль обновлена' });
        } catch (err) {
            res.status(500).json({ error: 'Ошибка' });
        }
    }
}

module.exports = { AuthController, JWT_SECRET };
