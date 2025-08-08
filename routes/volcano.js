var express = require('express');
var router = express.Router();
const authorizationOptional = require("../middleware/authorizationOptional");
const authorization = require("../middleware/authorization");


router.get('/:id', authorizationOptional, function (req, res, next) {
    const id = req.params.id;
    const hasAuthorization = req.hasAuthorization;
    if (Object.keys(req.query).length != 0) {
        res.status(404).json({ "error": true, "message": "Invalid query parameters. Query parameters are not permitted." });
        return;
    }

    req.db.from('data').select('*').where('id', '=', id)
        .then((rows) => {
            if (rows.length == 0) {
                res.status(404).json({ "error": true, "message": `Volcano with ID: ${id} not found.` });
                return;
            }
            const row = rows[0]
            let result = {
                "id": row.id,
                "name": row.name,
                "country": row.country,
                "region": row.region,
                "subregion": row.subregion,
                "last_eruption": row.last_eruption,
                "summit": row.summit,
                "elevation": row.elevation,
                "latitude": row.latitude,
                "longitude": row.longitude,
            }
            if (hasAuthorization) {
                result["population_5km"] = row.population_5km;
                result["population_10km"] = row.population_10km;
                result["population_30km"] = row.population_30km;
                result["population_100km"] = row.population_100km;
            }
            res.json(result)
        })
        .catch((err) => {
            res.json({ "error": true, "message": "error executing MySQL query" })
        })
});


router.post('/:id/comment', authorization, function (req, res, next) {
    const id = req.params.id;
    const email = req.email;
    const rating = req.body.rating;
    const comment = req.body.comment;

    if (!rating ||!comment) {
        res.status(400).json({
            error: true,
            message: "Request body incomplete: comment, rating are required.",
        });
        return;
    }
    if (typeof rating !== "number") {
        res.status(400).json({
            error: true,
            message: "Request body invalid: rating must be number only, from 1 to 5.",
        });
        return;
    }
    const ratingInt = parseInt(rating);
    if (ratingInt > 5 || ratingInt <= 0) {
        res.status(400).json({
            error: true,
            message: "Request body invalid: rating must be number only, from 1 to 5.",
        });
        return;
    }
    if (typeof comment !== "string") {
        res.status(400).json({
            error: true,
            message: "Request body invalid: comment must be strings only.",
        });
        return;
    }
    if (comment.length == 0 || comment > 1024) {
        res.status(400).json({
            error: true,
            message: "Request body invalid: comment length is from 1 to 1024.",
        });
        return;
    }

    req.db.from("users").select("*").where("email", "=", email).then((users) => {
        if (users.length == 0) {
            throw new error("User not found");
        }
        req.db.from("data").select("*").where("id", "=", id).then((volcano) => {
            if (volcano.length == 0) {
                throw new error("Volcano not found");
            }
            return req.db.from("comments").insert({ email, volcano_id: id, rating: ratingInt, 
                comment, created_at: new Date() }).returning("*");
        }).then(() => {
            res.status(201).json({ message: "Commment created" });
        }).catch((e) => {
            console.log(e)
            res.status(404).json({
                error: true,
                message: "Volcano Not Found",
            });
        });
    }).catch((e) => {
        res.status(404).json({
            error: true,
            message: "User Not Found",
        });
    });
});

router.get('/:id/comment', function (req, res, next) {
    const id = req.params.id;
    for (let key of Object.keys(req.query)) {
        if (key == "page" || key == "pagesize") {
            continue;
        }
        res.status(400).json({ "error": true, "message": "Invalid query parameter: " + key });
        return;
    }

    const page = parseInt(req.query.page) || 1;
    const pagesize = parseInt(req.query.pagesize) || 10;
    const offset = (page - 1) * pagesize;

    req.db.from("data").select("*").where("id", "=", id).then((volcano) => {
        if (volcano.length == 0) {
            throw new error("Volcano not found");
        }
        req.db.from('comments').select('*').where('volcano_id', '=', id).offset(offset).limit(pagesize)
            .then((rows) => {
                const comments = rows.map((row) => {
                    return {
                        "id": row.id,
                        "email": row.email,
                        "volcano_id": row.volcano_id,
                        "comment": row.comment,
                        "rating": row.rating,
                        "created_at": row.created_at
                    }
                });
                res.json({
                    page,
                    pagesize ,
                    comments
                })
            })
            .catch((err) => {
                res.json({ "error": true, "message": "error executing MySQL query" })
            })

    }).catch((e) => {
        res.status(404).json({
            error: true,
            message: "Volcano Not Found",
        });
    });
});

module.exports = router;