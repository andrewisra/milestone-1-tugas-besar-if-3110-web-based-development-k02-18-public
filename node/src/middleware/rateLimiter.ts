import { rateLimit } from 'express-rate-limit';
import { Request, Response } from 'express';

export const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: (req: Request, res: Response) => {
        return res.status(429).json({
            message: 'Too many requests, please try again after 15 minutes.'
        });
    },
});


export const adminLoginLimiter = rateLimit({
    windowMs: 5 * 60 * 1000,
    max: 5,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: (req: Request, res: Response) => {
        return res.status(429).json({
            message: 'Too many login attempts from this IP, please try again after 5 minutes.'
        });
    },
});