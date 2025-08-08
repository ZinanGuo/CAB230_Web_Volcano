const jwt = require('jsonwebtoken');
module.exports = function (req, res, next) {
    if (!("authorization" in req.headers)
        || !req.headers.authorization.match(/^Bearer /)
    ) {
        res.status(401).json({ error: true, message: "Authorization header ('Bearer token') not found" });
        return;
    }
    const token = req.headers.authorization.replace(/^Bearer /, "");
    try {
        console.log(token);
        const { email, exp } = jwt.verify(token, process.env.JWT_SECRET);
        console.log(email, exp)
        req.email = email;
    } catch (e) {
        res.status(400).json({ error: true, message: "Forbidden" });
        return;
    }
   
    next();
};
