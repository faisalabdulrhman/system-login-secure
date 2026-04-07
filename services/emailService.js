const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

async function sendVerificationEmail(to, code) {
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to,
        subject: 'Verification Code',
        text: `Your verification code is: ${code}`
    });
}

module.exports = { sendVerificationEmail };