import { Router } from 'express';
import { User } from '../../models/user.model.ts';

const router = Router();

router.route('/')
    .get(async (req, res) => {
        if (req.user?.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied' });
        }

        try {
            const users = await User.find({})
                .select('name email role createdAt updatedAt')
                .lean();
            return res.json({ data: users });
        } catch (error) {
            console.error('Error fetching users:', error);
            return res.status(500).json({ message: 'Error fetching users' });
        }
    })
    .post((req, res) => {
        const { name, age } = req.body;
        res.send({ data: req.body, message: `POST request to the homepage with data: ${name}, ${age}` });
    });

export default router;