const express = require('express');
const cors = require('cors')
require('dotenv').config();
const session = require('express-session');

const app = express();
const authRoutes = require('./routes/auth');

//middleware
app.use(express.json());
app.use(cors({
    origin:'http://localhost:5173',
    credentials:true
}))

//Routes


app.use(session({
    secret:process.env.GITHUB_CLIENT_SECRET,
    resave:false,
    saveUninitialized:true,
    cookie:{
        secure:true,
        httpOnly:true,
        sameSite:'none',
        maxAge: 24*60*60*1000
    }
}))

app.use('/auth',authRoutes);

//test route
app.get('/',(req,res) => {
    res.send('server running!');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT,() => {
    console.log(`Server running on port ${PORT}`);
})