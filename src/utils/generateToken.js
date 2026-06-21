const jwt = require('jsonwebtoken');

const generateToken = (userId, res) => {
    const payload = { id: userId };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d"
    });

    res.cookie("jwt", token, {
        httpOnly: true, // javascript k đọc được cookie
        secure: process.env.NODE_ENV === "production", //chỉ cookie qua https
        sameSite: "strict", //Chỉ gửi cookie khi request xuất phát từ chính website đó.
        maxAge: 1000 * 60 * 60 * 24 * 7, // 7 day
    });

    return token;
}

module.exports = generateToken;