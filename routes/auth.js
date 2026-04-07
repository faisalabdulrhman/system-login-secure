const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const { sendVerificationEmail } = require('../services/emailService');
const { generateCode } = require('../utils/authUtils');

const router = express.Router();

// ⚠️ هذه Mock DB - يتم استبدالها لاحقاً
let users = [];

/**
 * Register
 */
router.post('/register', async (req, res) => {
    const { email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const verificationCode = generateCode();

    users.push({
        email,
        password: hashedPassword,
        attempts: 0,
        lockedUntil: null,
        verified: false,
        verificationCode
    });

    await sendVerificationEmail(email, verificationCode);

    res.json({ message: 'User registered. Check email for verification code.' });
});

/**
 * Verify Email
 */
router.post('/verify', (req, res) => {
    const { email, code } = req.body;

    const user = users.find(u => u.email === email);

    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.verificationCode !== code) {
        return res.status(400).json({ message: 'Invalid code' });
    }

    user.verified = true;
    res.json({ message: 'Email verified successfully' });
});

/**
 * Login
 */
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    const user = users.find(u => u.email === email);

    if (!user) return res.status(404).json({ message: 'User not found' });

    // 🔒 Account Lock Check
    if (user.lockedUntil && user.lockedUntil > Date.now()) {
        return res.status(403).json({ message: 'Account locked. Try later.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        user.attempts += 1;

        if (user.attempts >= 5) {
            user.lockedUntil = Date.now() + 15 * 60 * 1000; // 15 دقيقة
            user.attempts = 0;
        }

        return res.status(400).json({ message: 'Wrong password' });
    }

    // Reset attempts
    user.attempts = 0;

    if (!user.verified) {
        return res.status(403).json({ message: 'Verify email first' });
    }

    const token = jwt.sign({ email }, process.env.JWT_SECRET, {
        expiresIn: '1h'
    });

    res.json({ token });
});

module.exports = router;