var express = require("express");
var router = express.Router();
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const authorization = require("../middleware/authorization");
const authorizationOptional = require("../middleware/authorizationOptional");
const moment = require("moment");

/* GET users listing. */

// Log in to an existing user account. A request body containing the user credentials must be sent.
router.post("/login", function (req, res, next) {
    // 1. Retrieve email and password from req.body
    const email = req.body.email;
    const password = req.body.password;

    // Verify body
    if (!email || !password) {
        res.status(400).json({
            error: true,
            message: "Request body incomplete, both email and password are required",
        });
        return;
    }

    // 2. Determine if user already exists in table
    req.db.from("users").select("*").where("email", "=", email).then((users) => {
        if (users.length === 0) {
            throw new error("Incorrect email or password");
        }
        // Compare password hashes
        const user = users[0];
        // 2.1 If user does exist, verify if passwords match
        return bcrypt.compare(password, user.password);
    }).then((match) => {
        if (!match) {
            throw new error("Incorrect email or password");
        }

        // 2.1.1 If passwords match, return JWT
        const expires_in = 60 * 60 * 24; // 24 hours
        const exp = Math.floor(Date.now() / 1000) + expires_in;
        const token = jwt.sign({ email, exp }, process.env.JWT_SECRET);
        res.status(200).json({
            token,
            token_type: "Bearer",
            expires_in,
        });
    }).catch((e) => {
        // Log error to the console and send response
        res.status(401).json({ error: true, message: e.message });
    });

});

//Creates a new user account. A request body containing the user to be registered must be sent.
router.post("/register", function (req, res, next) {
    // Retrieve email and password from req.body
    const email = req.body.email;
    const password = req.body.password;

    // Verify body
    if (!email || !password) {
        res.status(400).json({
            error: true,
            message: "Request body incomplete, both email and password are required",
        });
        return;
    }

    // Determine if user already exists in table
    req.db.from("users").select("*").where("email", "=", email).then((users) => {
        if (users.length > 0) {
            throw new error("User already exists");
        }
        // Insert user into DB
        const saltRounds = 10;
        const hashPassword = bcrypt.hashSync(password, saltRounds);
        return req.db.from("users").insert({ email, password: hashPassword });
    }).then(() => {
        res.status(201).json({ message: "User created" });
    }).catch((e) => {
        res.status(409).json({ error: true,message: "User already exists",
        });
    });
});

//Creates a new user account. A request body containing the user to be registered must be sent.
router.put("/:email/profile", authorization, function (req, res, next) {
    // Retrieve email and password from req.body
    const firstName = req.body.firstName;
    const lastName = req.body.lastName;
    const dob = req.body.dob;
    const address = req.body.address;
    const email = req.params.email;
    const authorizationEmail = req.email;
    if (email !== authorizationEmail) {
        res.status(403).json({ error: true, message: "Forbidden", });
        return;
    }
    if (!firstName || !lastName || !dob || !address) {
        res.status(400).json({
            error: true,
            message: "Request body incomplete: firstName, lastName, dob and address are required.",
        });
        return;
    }

    if (typeof firstName !== "string" || typeof lastName !== "string" || typeof dob !== "string" || typeof address !== "string" ||
        firstName === "" || lastName === "" || dob === "" || address === "") {
        res.status(400).json({
            error: true,
            message: "Request body invalid: firstName, lastName and address must be strings only.",
        });
        return;
    }

    if (!moment(dob, "YYYY-MM-DD",true).isValid()) {
        res.status(400).json({
            error: true,
            message: "Invalid input: dob must be a real date in format YYYY-MM-DD.",
        });
        return;
    }

    if (!moment(dob, "YYYY-MM-DD",true).isBefore(moment())) {
        res.status(400).json({
            error: true,
            message: "Invalid input: dob must be a date in the past.",
        });
        return;
    }

    const updateInfo = {
        firstName: firstName,
        lastName: lastName,
        dob: dob,
        address: address,
    };
    console.log(updateInfo);
    req.db.from("users").select("*").where("email", "=", email).then((users) => {
        if (users.length == 0) {
            throw new error("User not found");
        }
        req.db("users").where("email", email).update(updateInfo).then((_) => {
            res.status(200).json({
                email: email,
                firstName: firstName,
                lastName: lastName,
                dob: dob,
                address: address,
            });
        }).catch((error) => {
            res.status(500).json({ message: "Database error - not updated" });
        });

    }).catch((e) => {
        res.status(404).json({
            error: true,
            message: "User Not Found",
        });
    });
});

//Creates a new user account. A request body containing the user to be registered must be sent.
router.get("/:email/profile", authorizationOptional, function (req, res, next) {
    let hasAuthorization = req.hasAuthorization;
    const authorizationEmail = req.email;
    const email = req.params.email;
    if(email !== authorizationEmail )
    {
        hasAuthorization = false;
    }
    // Determine if user already exists in table
    queryUsers = req.db.from("users").select("*").where("email", "=", email).then((users) => {
        if (users.length == 0) {
            return res.status(404).json({
                error: true,
                message: "User not found",
            });
        }
        const user = users[0];
        let profile = {
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
        };
        if (hasAuthorization) {
            if (user.dob != null) {
                const dateObject = moment(user.dob);
                profile.dob = dateObject.format('YYYY-MM-DD');
            } else {
                profile.dob = null;
            }
            profile.address = user.address;
        }
        console.log(profile)
        res.status(200).json(profile);
    }).catch((e) => {
        res.status(409).json({
            error: true,
            message: "User already exists",
        });
    });
});

module.exports = router;
