const express = require('express');
require("dotenv").config();
const jwt = require('jsonwebtoken');

const authchecker = async (req, res, next) => {
    try {
        const authheader = req.headers.authorization;
        if (!authheader || !authheader.startsWith('Bearer ')) {
            return res.status(401).json({ message: "token required" });

        }
        const token = authheader.split(" ")[1];
        const istrue = jwt.verify(token, process.env.JWT_SECRET);
        if (!istrue || !istrue.email) {
            return res.status(401).json({ message: "token invaild" });
        }
        req.user = istrue,
            next(); 
    }
    catch (error) {
        res.status(500).json({ error: error.message });
        console.log("ERROR CONNECTING THIS");
    }
}
module.exports = authchecker;