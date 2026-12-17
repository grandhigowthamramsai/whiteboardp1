const mongoose = require('mongoose');
const postSchema = new mongoose.Schema({
    board_id:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'canvas',
        trim:true,
        required:true,
    },
    user_id: {
       type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        trim: true,
        required:true,

    },
    content: {
        type: String,
        required: true,
        trim: true,
    },
    numberoflikes: {
        type: Number,
        default: 0,

    }
},{
    timestamps: true,
    collection: 'posts',
});
postSchema.statics.createpost = async function (board_id,user_id, content) {
    try {
        const post = new this({
user_id,board_id,content,

        })
        const newpost = await post.save();
        return newpost;
    }
    catch (error) {
        throw new Error(`Error creating post: ${error.message}`);
    }
}
postSchema.statics.getpost = async function (id) {
    try {
        const post = await this.find({"board_id":id}).sort({"createdAt":1}).limit(20);        
        return post;
    }
    catch (error) {
        throw new Error(`Error fetching posts: ${error.message}`);
    }
}
const postmodel = mongoose.model('Posts', postSchema);
module.exports = postmodel;
