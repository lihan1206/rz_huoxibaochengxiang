import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import * as jsonwebtoken from 'jsonwebtoken';
import prisma from '../config/prisma';
import { logAudit } from '../utils/auditLogger';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwtkey_huoxi';

export const login = async (req: Request, res: Response) => {
    try {
        const { username, password } = req.body;

        const user = await prisma.user.findUnique({ where: { username } });

        if (!user) {
            return res.status(401).json({ error: 'User not found' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jsonwebtoken.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });

        await logAudit(user.id, '用户登录', `用户 ${user.username} 成功登录系统`);

        res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const register = async (req: Request, res: Response) => {
    try {
        const { username, password, email, role } = req.body;

        const existing = await prisma.user.findFirst({
            where: { OR: [{ username }, { email }] }
        });

        if (existing) {
            return res.status(400).json({ error: 'Username or email already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await prisma.user.create({
            data: {
                username,
                email,
                password: hashedPassword,
                role: role || '研究员'
            }
        });

        await logAudit(newUser.id, '用户注册', `新用户 ${newUser.username} 注册了账号`);

        res.status(201).json({ message: 'User created successfully', userId: newUser.id });
    } catch (error) {
        res.status(500).json({ error: 'Registration failed' });
    }
};
