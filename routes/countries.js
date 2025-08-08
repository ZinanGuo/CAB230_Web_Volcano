var express = require('express');
var router = express.Router();

/* GET countries API. */
router.get('/', function (req, res, next) {
    if (JSON.stringify(req.query) === '{}') {
        req.db.from('data').select("country").orderBy("country").distinct()
            .then((rows) => {
                const countries = rows.map(row => row.country);
                res.json(countries);
            })
            .catch((err) => {
                console.log(err);
                res.json({ "error": true, "message": "error in MySQL query" })
            })
        return;
    }
    res.status(400).json({ "error": true, "message": "Invalid query parameters. Query parameters are not permitted." });
});

module.exports = router;
