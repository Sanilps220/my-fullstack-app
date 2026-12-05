import { Request, Router } from 'express';
import { LoginPayload, RegisterPayload } from '../../../shared/types.ts';
import { User } from '../../models/user.model.ts';
import jwt from 'jsonwebtoken';

const router = Router();

const signToken = (id: string, role: string) =>
    jwt.sign({ id, role }, process.env.JWT_SECRET as string, { expiresIn: '7d' });

router.post('/login', async (req: Request<{}, {}, LoginPayload>, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email }).select('+password');
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }
        const token = signToken(user._id.toString(), user.role);

        res.send({

            token,
            user: {
                _id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role,

            }, message: `Login successful`
        });
    } catch (error) {
        res.status(500).send({ message: 'Error occurred while processing the request' });
    }
});

router.post('/register', async (req: Request<{}, {}, RegisterPayload>, res) => {
    try {
        const { name, email, password, role } = req.body;

        const existing = await User.findOne({ email });
        if (existing) {
            return res.status(400).send({ message: 'User already exists' });
        }
        const user = await User.create({ name, email, password, role: role || 'user' });
        const token = signToken(user._id.toString(), user.role);

        res.status(201).json({

            token,
            user: {
                _id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role,
            },

            message: `Sign-up successful`
        });
    } catch (error) {
        console.error('Error during registration:', error);
        res.status(500).send({ message: 'Error occurred while processing the request' });
    }
});

export default router;