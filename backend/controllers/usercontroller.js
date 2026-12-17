const nodemailer = require("nodemailer");
require("dotenv").config();
const otpGenerator = require("otp-generator");
 
const { users, otp, tokens } = require("../models/usermodel");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
 
// Access token = short lived (sent with every API call).
// Refresh token = long lived (only used to get a new access token).
const ACCESS_TOKEN_EXPIRES = process.env.ACCESS_TOKEN_EXPIRES || "15m";
const REFRESH_TOKEN_EXPIRES = process.env.REFRESH_TOKEN_EXPIRES || "7d";
 
 
// Creates both tokens for a user. Only a hash of the refresh token is stored.
const issueTokens = async function (user) {
    if (!process.env.JWT_SECRET || !process.env.JWT_REFRESH_SECRET) {
        throw new Error("JWT_SECRET and JWT_REFRESH_SECRET must be set in .env");
    }
 
    const payload = { id: user.id, email: user.email };
 
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: ACCESS_TOKEN_EXPIRES,
    });
 
    // jwtid makes every refresh token unique, even if issued in the same second.
    const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
        expiresIn: REFRESH_TOKEN_EXPIRES,
        jwtid: crypto.randomUUID(),
    });
 
    const { exp } = jwt.decode(refreshToken);
    await tokens.saveToken(user.id, refreshToken, new Date(exp * 1000));
 
    return { token, refreshToken };
};
 
 
const createuser = async function (req, res) {
    try {
        console.log("received");
        const { name, email, password } = req.body;
        const user1 = await otp.getotp(email);
 
        // An OTP already exists for this email: send it again and stop here.
        if (user1) {
            const otp1 = user1.otp;
 
            const message = {
                from:process.env.PASS_EMAIL,
                to: email,
                subject: "OTP Verification for signup of user in whiteboard app",
                text: "Your OTP for signup is \n " + otp1,
            };
 
            const transporter = nodemailer.createTransport({
                service: "Gmail",
                auth: {
                    user:process.env.PASS_EMAIL,
                    pass: process.env.PASS_CODE,
                },
            });
 
            try {
                await transporter.verify();
                console.log("Server is ready to take our messages");
            } catch (err) {
                console.error("Verification failed:", err);
            }
 
            try {
                const info = await transporter.sendMail(message);
                console.log("Message sent: %s", info.messageId);
                console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
            } catch (err) {
                console.error("Error while sending mail:", err);
            }
 
            return res.status(200).json({ message: "OTP sent" });
        }
 
        const otp1 = otpGenerator.generate(6, {
            specialChars: false,
            upperCaseAlphabets: false,
            lowerCaseAlphabets: false,
        });
 
        // Save the pending signup (name, email, hashed password, otp) FIRST.
        // If it is rejected (weak password, email already used...) no email is sent.
        // The real user is created in verifyotp once the OTP matches.
        const user = await otp.createotp(name, email, password, otp1);
 
        const message = {
            from:process.env.PASS_EMAIL,
            to: email,
            subject: "OTP Verification for signup of user in whiteboard app",
            text: "Your OTP for signup is \n " + otp1,
        };
 
        const transporter = nodemailer.createTransport({
            service: "Gmail",
            auth: {
                user:process.env.PASS_EMAIL,
                pass: process.env.PASS_CODE,
            },
        });
 
        try {
            await transporter.verify();
            console.log("Server is ready to take our messages");
        } catch (err) {
            console.error("Verification failed:", err);
        }
 
        try {
            const info = await transporter.sendMail(message);
            console.log("Message sent: %s", info.messageId);
            console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
        } catch (err) {
            console.error("Error while sending mail:", err);
        }
 
        console.log("user", user);
        res.status(201).json({ message: "OTP sent" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to create user" });
    }
};
 
 
const verifyotp = async function (req, res) {
    try {
        const { email } = req.body;
 
        // Check the OTP against the one sent to the user.
        // If it matches, the user is created in the users collection.
        const userverified = await otp.verifyotp(email, req.body.otp);
        console.log("userverified", userverified);
 
        if (!userverified) {
            return res.status(400).json({ message: "Invalid OTP" });
        }
 
        // login functionality
        return res.status(200).json({ message: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to verify OTP" });
    }
};
 
 
const login = async function (req, res) {
    try {
        const { email, password } = req.body;
 
        const user = await users.getuser(email, password);
        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }
 
        const { token, refreshToken } = await issueTokens(user);
        res.status(200).json({
            token: token,
            refreshToken: refreshToken,
            message: "successful",
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to login" });
    }
};
 
 
const getuser = async function (req, res) {
    try {
      console.log("getuser called");
        const user = await users.getusers1(req.user.email);
        console.log("user", user);
        if (!user) {
 
            return res.status(401).json({ message: "user not found" });
        }
 
        return res.status(200).json(user);
    } catch (error) {
        console.error(error);
        // An expired or bad access token is a 401, so the client can refresh.
        if (error.name === "TokenExpiredError") {
            return res.status(408).json({ message: "token expired" });
        }
        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({ message: "token invalid" });
        }
        res.status(500).json({ error: "Failed to fetch user" });
    }
};
 
 
const getalluser = async function (req, res) {
    try {
        const { email } = req.body;
        const user = await users.getalluser(email);
 
        if (!user) {
            return res.status(200).json({});
        }
        res.status(200).json(user);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to fetch users" });
    }
};
 
 
// Exchange a refresh token for a new access token + a new refresh token.
// Each refresh token works only once (rotation): the old one is deleted.
const refreshtoken = async function (req, res) {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            return res.status(401).json({ message: "refresh token required" });
        }
 
        let payload;
        try {
            payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        } catch (err) {
            return res.status(401).json({ message: "refresh token invalid" });
        }
 
        // Must still be on record (not used before, not logged out).
        const stored = await tokens.findToken(refreshToken);
        if (!stored) {
            return res.status(401).json({ message: "refresh token invalid" });
        }
 
        await tokens.deleteToken(refreshToken);
 
        const user = await users.findById(payload.id);
        if (!user) {
            return res.status(401).json({ message: "user not found" });
        }
 
        const newTokens = await issueTokens(user);
        return res.status(200).json({
            token: newTokens.token,
            refreshToken: newTokens.refreshToken,
            message: "successful",
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to refresh token" });
    }
};
 
 
// Logout: delete the refresh token so it can never be used again.
const logout = async function (req, res) {
    try {
        const { refreshToken } = req.body;
        if (refreshToken) {
            await tokens.deleteToken(refreshToken);
        }
        return res.status(200).json({ message: "logged out" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to logout" });
    }
};
 
 
module.exports = {
    getalluser,
    login,
    getuser,
    createuser,
    verifyotp,
    refreshtoken,
    logout,
};
 
