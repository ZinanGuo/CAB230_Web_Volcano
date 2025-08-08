var express = require('express');
var router = express.Router();


/**
 * Returns a list of volcanoes that are associated with the queried country. 
 * The country query parameter is required. The list can optionally be filtered 
 * by using the populatedWithin query parameter. 
 * This will return a filtered list of volcanoes that have at least one person 
 * living within the provided radius.
 */
router.get('/', function (req, res, next) {
    for (let key of Object.keys(req.query)) {
        if (key == "country" || key == "populatedWithin") {
            continue;
        }
        res.status(400).json({ "error": true, "message": "Invalid query parameter: " + key });
        return;
    }
    const { country, populatedWithin = null } = req.query;


    if (country) {
        if (populatedWithin && !(["5km", "10km", "30km", "100km"].includes(populatedWithin))) {
            res.status(400).json({ "error": true, "message": `Invalid value for populatedWithin: ${populatedWithin}. Only: 5km,10km,30km,100km are permitted.` });
            return;
        }
        // population_{5km,10km,30km,100km} – the number of people that live within 5/10/30/100km of the volcano
        if (populatedWithin) {
            req.db.from('data').select("id", "name", "country", "region", "subregion").orderBy("id").where("country", country).where(`population_${populatedWithin}`, ">", 0).orderBy("id")
                .then((rows) => {
                    res.json(rows);
                })
                .catch((err) => {
                    console.log(err);
                    res.json({ "error": true, "message": "error in MySQL query" })
                });
        }
        else {
            req.db.from('data').select("id", "name", "country", "region", "subregion").orderBy("id").where("country", country).orderBy("id")
                .then((rows) => {
                    res.json(rows);
                })
                .catch((err) => {
                    console.log(err);
                    res.json({ "error": true, "message": "error in MySQL query" })
                })
        }
        return;
    }
    // Missing country query parameter or query parameters invalid. Click on 'Schema' below to see the possible error responses.
    res.status(400).json({ "error": true, "message": "Country is a required query parameter" });
});

module.exports = router;
