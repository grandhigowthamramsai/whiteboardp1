const express = require('express');
const router = express.Router();
const { getalluser, login, getuser, createuser,verifyotp,refreshtoken } = require('../controllers/usercontroller');
const authchecker = require('../middleware/authmiddleware');

router.post('/create', (req, res) => {
    createuser(req, res);
});
router.post('/verifyotp', (req, res) => {
    verifyotp(req, res);
});


router.post('/login', (req, res) => {
    login(req, res);
});
router.get('/getprofile', authchecker, (req, res) => {
    console.log(req.user);
    //getuser(req, res);
    res.status(200).json({ message: "getprofile route", user: req.user.email });
    console.log("getprofile route");
});
router.post('/getall', authchecker, (req, res) => {
    getalluser(req, res);
});
router.delete('/logout', authchecker, (req, res) => {
    deleteuser(req, res);
});
router.post('/refresh', refreshtoken);
module.exports = router;