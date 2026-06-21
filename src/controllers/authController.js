const { prisma } = require('../config/db.js');
const bcrypt = require('bcryptjs'); // hash password
const generateToken = require('../utils/generateToken.js');

//Regist 
const registUser = async (req, res) => {
    const { name, email, password } = req.body;

    //Check if user already exists?
    const userExists = await prisma.user.findUnique({
        where: {
            email,
        }
    });

    if (userExists) {
        return res.status(400).json({ error: "User existed" })
    }

    //Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    //Create User
    const user = await prisma.user.create({
        data: {
            name,
            email,
            password: hashedPassword
        }
    });

    //Generate Token
    const token = generateToken(user.id, res);

    res.status(201).json({
        status: "success",
        data: {
            user: {
                id: user.id,
                name,
                email
            }
        },
        token
    });

};

//Login
const logIn = async (req, res) => {
    const { email, password } = req.body;

    //Check if user exists?
    const user = await prisma.user.findUnique({
        where: {
            email,
        },
    });

    if (!user) {
        return res.status(400).json({ error: "User not existed or Invalid password" });
    }

    //Check password?
    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
        return res.status(401).json({ error: "Invalid email or password" });
    }

    //Generate Token
    const token = generateToken(user.id, res);

    res.status(200).json({
        status: "success",
        data: {
            user: {
                id: user.id,
                name: user.name,
                email: email
            }
        },
        token
    });

}

//Logout
const logOut = async (req, res) => {
    res.cookie("jwt", "", {
        httpOnly: true,
        expires: new Date(0)
    });

    res.status(200).json({
        status: "success",
        message: "Logged out successfully"
    });
}

module.exports = {
    registUser,
    logIn,
    logOut
};