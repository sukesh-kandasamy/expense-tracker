const express = require('express');
const path = require('path');
const app = express();

// Routers
const expenseRouter = require('./router/expenseRouters');
const authRouter = require('./router/authRouters');


app.set('view engine', 'ejs');

app.set('views', path.join(__dirname, 'templates'));

const prefix = {
    'expense' : 'e',
    'authentication': 'auth'
}


app.use(`/${prefix['expense']}`, expenseRouter);
app.use(`/${[prefix['authentication']]}`, authRouter);





const connection = 

app.get('/', function (req, res) {
    res.render('lander');
});







app.listen(80, function () {
    console.log("App is running");
});