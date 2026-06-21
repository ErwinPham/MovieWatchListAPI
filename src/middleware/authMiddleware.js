const jwt = require('jsonwebtoken');
const { prisma } = require('../config/db.js');

const authMiddleware = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
        token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies?.jwt) {
        token = req.cookies.jwt;
    }

    if (!token) {
        return res.status(401).json({ error: "Not authorized, no token provided" });
    }

    // Verify Token
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET); // decode lấy ra đc id của user chứa trong token

        const user = await prisma.user.findUnique({
            where: {
                id: decoded.id,
            }
        });

        if (!user) {
            return res.status(401).json({ error: "User no longer exists" });
        }

        // Tạo obj req.user
        req.user = user;

        next();
    } catch (err) {
        return res.status(401).json({ error: "Not authorized, token failed" });
    }
}

module.exports = authMiddleware;