const jwt = require('jsonwebtoken');
module.exports = function (req, res, next) {
    if (!("authorization" in req.headers)) {
        req.hasAuthorization = false;
        next();
        return;
    }
    if (!req.headers.authorization.match(/^Bearer /)) {
        res.status(401).json({ error: true, message: "Authorization header is malformed" });
        return;
    }
    const token = req.headers.authorization.replace(/^Bearer /, "");
    try {
        const { email, exp } =jwt.verify(token, process.env.JWT_SECRET);
        req.email = email;
    } catch (e) {
        res.status(401).json({ error: true, message: "Invalid JWT token" });
        return;
    }
    req.hasAuthorization = true;
    next();
};
