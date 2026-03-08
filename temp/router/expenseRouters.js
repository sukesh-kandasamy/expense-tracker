const express = require('express');

const router = express.Router();

router.get('/', (req, res) => {
    res.send('I am a expense router');
});

router.get('/add', function (req, res) {
    res.render('expense/add');
});

router.get('/delete', function (req, res) {
    res.render('expense/delete');
});

module.exports = router;