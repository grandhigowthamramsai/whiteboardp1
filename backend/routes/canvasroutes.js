const express = require('express');
const router = express.Router();
const { createcanvas, getcanvas, getsharedcanvas, deletecanvas, updatecanvas, sharecanvas, getelementcanvas,getsharedusers,removeshareduser } = require('../controllers/canvascontroller');
const authchecker = require('../middleware/authmiddleware');
router.post('/createcanvas',  (req, res) => {
    createcanvas(req, res);
})
router.get('/getcanvas',  (req, res) => {
    getcanvas(req, res);
})
router.get('/getsharedcanvas',  (req, res) => {
    getsharedcanvas(req, res);

});
router.delete('/deletecanvas',  (req, res) => {
    deletecanvas(req, res);

});
router.put('/updatecanvas',  (req, res) => {
    updatecanvas(req, res);
});
router.put('/sharecanvas',  (req, res) => {
    sharecanvas(req, res);
});
router.post('/getelementcanvas',  (req, res) => {
    getelementcanvas(req, res);
});
router.post('/getsharedusers',  (req, res) => {
    console.log("XXXXX");
    getsharedusers(req, res);
});
router.delete('/removeshareduser',  (req, res) => {
    removeshareduser(req, res);
});

module.exports = router;


