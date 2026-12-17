const express = require('express');
const router = express.Router();
const authchecker = require('../middleware/authmiddleware');
const { createpost, getposts } = require('../controllers/postcontroller');
router.post('/sendpost', (req, res) => {
    console.log(req.body);
    createpost(req, res);
});

router.get('/getposts', (req, res) => {
    getposts(req, res);
});
router.delete('/deleteposts', (req, res) => {
    deleteposts(req, res);
});
router.post('/likeposts', (req, res) => {
    likeposts(req, res);
});

module.exports = router;