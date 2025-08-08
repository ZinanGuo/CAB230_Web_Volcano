require("dotenv").config();
var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

const swaggerUI = require('swagger-ui-express');
const swaggerDocument = require('./docs/swagger.json');

var countriesRouter = require('./routes/countries');
var volcanoesRouter = require('./routes/volcanoes');
var volcanoRouter = require('./routes/volcano');
var usersRouter = require('./routes/users');

const options = require('./knexfile');
const knex = require('knex')(options);
const cors = require('cors');
const https = require('https');
const http = require('http');

const fs = require('fs');
const credentials = {
    key: fs.readFileSync("selfsigned.key", "utf8"),
    cert: fs.readFileSync("selfsigned.crt", "utf8")
};

var app = express();

app.use((req, res, next) => {
    req.db = knex;
    next();
});

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(cors());

app.use('/', swaggerUI.serve);
app.get('/', swaggerUI.setup(swaggerDocument));

app.use('/countries', countriesRouter);
app.use('/volcanoes', volcanoesRouter);
app.use('/volcano', volcanoRouter);
app.use('/user', usersRouter);

app.get('/me', function (req, res, next) {
    res.status(200).json({ name: "Zinan Guo", student_number: "n11143851" });
});


// catch 404 and forward to error handler
app.use(function (req, res, next) {
    next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
    if (err.status === 404) {
        res.status(404).json({
            message: "404 Not Found: The requested resource was not found on this server.",
            error: err.message
        });
    } else {

        res.status(err.status || 500).json({
            message: "An internal server error occurred",
            error: err.message
        });
    }
});

const httpsServer = https.createServer(credentials, app);
const httpServer = http.createServer(app);
const port = process.env.PORT || 3000;
var use_https = true;

if (use_https) {
    httpsServer.listen(port, () => {
        console.log(`Server listening on https://localhost:${port}`);
        console.log(`swagger UI https://localhost:${port}`);
    });
} else {
    httpServer.listen(port, () => {
        console.log(`Server listening on http://localhost:${port}`);
        console.log(`swagger UI http://localhost:${port}`);
    });
}

module.exports = app;
