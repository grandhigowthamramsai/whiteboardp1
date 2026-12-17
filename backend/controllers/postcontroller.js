const post = require('../models/postmodel');
require("dotenv").config();


const createpost = async function (req, res) {
    try {
        const { id, content } = req.body;
        const user_id=req.user.id;
        const newpost = await post.createpost(id,user_id, content);
        res.status(201).json(newpost);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to create post" });
    }

}
const getposts = async function (req, res) {
    try {
        
        const getposts = await post.getpost(req.query.id);
        console.log(getposts);
        res.status(200).json(getposts);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to fetch posts" });
    }

}
const deleteposts=async function (req, res) {
    try {
        const getposts = await post.delete(id,user_id);
        res.status(200).json({"message":"successful"});
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to delete post" });
    }

}
const likeposts=async function (req, res) {
    try {
        const getposts = await post.like(id,user_id);
        res.status(200).json(getposts);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to like post" });
    }
}
module.exports = {
    createpost,
    getposts,
    deleteposts,
    likeposts
}