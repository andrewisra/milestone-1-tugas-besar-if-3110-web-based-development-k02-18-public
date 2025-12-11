// src/middleware/rateLimiter.ts
import { rateLimit } from 'express-rate-limit';
import { Request, Response } from 'express';

// Konfigurasi umum untuk Rate Limiting
export const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 menit
    max: 100, // Batasi setiap IP menjadi 100 request per windowMs
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: (req: Request, res: Response) => {
        // Response saat limit tercapai
        return res.status(429).json({
            message: 'Too many requests, please try again after 15 minutes.'
        });
    },
});


// Konfigurasi KHUSUS untuk Admin Login (lebih ketat)
export const adminLoginLimiter = rateLimit({
    windowMs: 5 * 60 * 1000, // 5 menit
    max: 5, // Batasi setiap IP menjadi 5 percobaan login per 5 menit
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: (req: Request, res: Response) => {
        // Response saat limit tercapai
        return res.status(429).json({
            message: 'Too many login attempts from this IP, please try again after 5 minutes.'
        });
    },
});