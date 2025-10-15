const express = require('express');
const axios = require('axios');
const router = express.Router();

let lastUserData = null;

router.get('/github',(req,res)=>{
    const client_id = process.env.GITHUB_CLIENT_ID;
    const redirect_uri = process.env.REDIRECT_URI;

    const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${client_id}&redirect_uri=${redirect_uri}&scope=read:user repo`;

    //redirect user to github login
    res.redirect(githubAuthUrl);
});

router.get('/github/callback', async (req,res)=>{
    console.log(req.query);
    const code = req.query.code;

    if(!code){
        return res.status(400).json({
            error:"Code not found"
        });
    }

    try{
        const tokenResponse = await axios.post(
            "https://github.com/login/oauth/access_token",
            {
                client_id: process.env.GITHUB_CLIENT_ID,
                client_secret: process.env.GITHUB_CLIENT_SECRET,
                code,
                redirect_uri: process.env.REDIRECT_URI
            },
            {headers: {Accept: "application/json"}}
        )

        console.log('token response:', tokenResponse.data);

        const accessToken = tokenResponse.data.access_token;
        // res.json({access_token: accessToken});

        if(!accessToken) return res.status(400).json({error: "No Access token"});

        //fetching user data
        const userResponse = await axios.get('https://api.github.com/user',{
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Accept': 'application/json'
            }
        })
        // console.log(userResponse.data)

        //fetching user repos
        const userRepo = await axios.get('https://api.github.com/user/repos',{
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Accept': 'application/json'
            }
        })

        // res.json({
        //     // access_token: accessToken,
        //     user: userResponse.data,
        //     repos:userRepo.data
        // })


        lastUserData = {
            user: userResponse.data,
            repos:userRepo.data
        }

        res.redirect('http://localhost:5173/dashboard')


    }catch(error){
        res.status(500).json({
            error:"Failed to exchange code for access token"
        })
    }
})


router.get('/userdata',(req,res)=>{
    if(lastUserData) res.json(lastUserData);
    else res.status(400).json({error:"No data available"})
})

router.get('/logout',(req,res)=>{
    console.log("Logout request received")
    console.log("session before destroy:", req.session)

    if(!req.session)
    {
        return res.status(200).json({message:'No active session'})
    }

    res.session.destroy((err)=>{
        if(err){
            console.error('Session destroy error', err);
            return res.status(500).json({error:'Failed to logout', details: err.message})
        }
        //Clear cookies in browser
        res.clearCookie('connect.sid');
        console.log('session destroyed successfully')
        return res.status(200).json({message:'Logged out'})
    })
})

module.exports = router;

