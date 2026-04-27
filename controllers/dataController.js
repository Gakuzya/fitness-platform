const DataModel = require('../models/dataModel');
const UserModel = require('../models/userModel');
const { getDB } = require('../config/database');

class DataController {
    static async search(req, res) {
        try {
            const { q } = req.query;
            if (!q) return res.json({ posts: [], tips: [] });
            const results = await DataModel.search(q);
            res.json(results);
        } catch (err) {
            res.status(500).json({ error: 'Ошибка БД' });
        }
    }

    static async getTips(req, res) {
        try {
            const tips = await DataModel.getTips();
            res.json(tips);
        } catch (err) {
            res.status(500).json({ error: 'Ошибка БД' });
        }
    }

    static async addWeight(req, res) {
        try {
            const { weight } = req.body;
            if (!weight) return res.status(400).json({ error: 'Нет веса' });
            await DataModel.addWeight(req.user.id, weight);
            
            // 2 XP за добавление веса (калькулятор)
            const info = await UserModel.addXP(req.user.id, 2);
            res.status(201).json({ message: 'Вес добавлен', xp_info: info });
        } catch (err) {
            res.status(500).json({ error: 'Ошибка БД' });
        }
    }

    static async getWeightInfo(req, res) {
        try {
            const history = await DataModel.getWeightHistory(req.user.id);
            res.json(history);
        } catch (err) {
            res.status(500).json({ error: 'Ошибка БД' });
        }
    }

    // Тренировки
    static async getWorkouts(req, res) {
        try {
            const workouts = await DataModel.getWorkouts(req.user.id);
            res.json(workouts);
        } catch (err) { res.status(500).json({ error: 'Ошибка БД' }); }
    }
    static async addWorkout(req, res) {
        try {
            const { title, duration, calories } = req.body;
            if (!title || !duration || !calories) return res.status(400).json({ error: 'Поля обязательны' });
            const newW = await DataModel.addWorkout(req.user.id, title, duration, calories);
            res.status(201).json(newW);
        } catch (err) { res.status(500).json({ error: 'Ошибка БД' }); }
    }
    static async deleteWorkout(req, res) {
        try {
            await DataModel.deleteWorkout(req.params.id, req.user.id);
            res.json({ message: 'Удалено' });
        } catch (err) { res.status(500).json({ error: 'Ошибка БД' }); }
    }

    // Питание
    static async getMeals(req, res) {
        try {
            const meals = await DataModel.getMeals(req.user.id);
            res.json(meals);
        } catch (err) { res.status(500).json({ error: 'Ошибка БД' }); }
    }
    static async addMeal(req, res) {
        try {
            const { name, type, calories } = req.body;
            if (!name || !type || !calories) return res.status(400).json({ error: 'Поля обязательны' });
            const newM = await DataModel.addMeal(req.user.id, name, type, calories);
            res.status(201).json(newM);
        } catch (err) { res.status(500).json({ error: 'Ошибка БД' }); }
    }
    static async deleteMeal(req, res) {
        try {
            await DataModel.deleteMeal(req.params.id, req.user.id);
            res.json({ message: 'Удалено' });
        } catch (err) { res.status(500).json({ error: 'Ошибка БД' }); }
    }
}

module.exports = DataController;
