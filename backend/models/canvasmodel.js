const mongoose = require('mongoose');
const canvasschema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    name: {
        type: String,
        required: true,
        trim: true,
    },
    shared: {
        type: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        }]
    },
 
    elements: {
        type: [{ type: mongoose.Schema.Types.Mixed }],
                default: [],
 
    }
 
}, {
    timestamps: true,
})
 
canvasschema.statics.createcanvas = async function (email, name) {
    try {
        const user = await mongoose.model('User').findOne({ email })
        if (!user) {
            throw new Error("User not found");
        }
        const canvas = new this({
            owner: user._id,
            name,
 
        })
        const canvas1 = await canvas.save();
        return;
    }
    catch (error) {
        throw new Error(`Error creating canvas: ${error.message}`);
    }
}
 
canvasschema.statics.getcanvas = async function (email) {
    try {
        const user = await mongoose.model('User').findOne({ email });
        const canvases = await this.find({ owner: user._id });
        return canvases;
    }
    catch (error) {
        throw new Error(`Error fetching canvases: ${error.message}`);
    }
}
canvasschema.statics.getsharedcanvas = async function (email) {
    try {
 
        const user = await mongoose.model('User').findOne({ email })
        const canvases = await this.find({
            shared: { $in: [user._id] }
        });
        return canvases;
    }
    catch (error) {
        throw new Error(`Error fetching shared canvases: ${error.message}`);
    }
}
canvasschema.statics.deletecanvas = async function (email, id) {
    try {
 
        const user = await mongoose.model('User').findOne({ email })
        const canvas = await this.findById(id);
        if (!canvas) {
            throw new Error("Canvas not found");
        }
        if (!user) {
            throw new Error("User not found");
        }
 
        if (!user._id.equals(canvas.owner)) {
            throw new Error("You are not the owner of this canvas");
        }
        await this.findByIdAndDelete(id);
        return;
    }
    catch (error) {
        throw new Error(`Error deleting canvas: ${error.message}`);
    }
}
canvasschema.statics.updatecanvas = async function (email, id, elements) {
    try {
console.log(email);
        const user = await mongoose.model('User').findOne({ email })
       // console.log(user);
 
        const canvas = await this.findById(id);
       // console.log(canvas);
        if (!canvas) {
            console.log("xxxx");
            throw new Error("Canvas not found");
        }
        if (!user) {
                        console.log("xxxx");
 
            throw new Error("User not found");
        }
 
        if (!user._id.equals(canvas.owner)) {
 
 
            throw new Error("You are not the owner of this canvas");
        }
 
        const updatedCanvas = await this.findByIdAndUpdate(id, { elements: elements }, { new: true });
        return;
    }
    catch (error) {
        throw new Error(`Error updating canvas: ${error.message}`);
    }
}
canvasschema.statics.sharecanvas = async function (email, id, shareemail) {
    try {
        const user = await mongoose.model('User').findOne({ email: shareemail });
        const user1 = await mongoose.model('User').findOne({ email: email });
 
        if (!user) {
            throw new Error("User to share with not found");
        }
        if (!user1) {
            throw new Error("User not found");
        }
 
        if (user.equals(user1)) {
            throw new Error("Cannot share a canvas with yourself");
        }
 
        await this.findByIdAndUpdate(id, { shared: user._id });
        return;
    }
    catch (error) {
        throw new Error(`Error sharing canvas: ${error.message}`);
    }
 
}
canvasschema.statics.getelementcanvas = async function (email, id) {
    try {
 
        const user1 = await mongoose.model('User').findOne({ email: email });
        const canvas = await this.findById(id);
 
        if (!user1) {
            throw new Error("User not found");
        }
        if (!canvas) {
            throw new Error("Canvas not found");
        }
 
        const elements = canvas.elements;
 
        return elements;
 
    }
    catch (error) {
        throw new Error(`Error fetching canvas elements: ${error.message}`);
    }
}

  
canvasschema.statics.isMember = async function (email, roomId) {
    if (!email || !mongoose.isValidObjectId(roomId)) return false;
 
    const user = await mongoose.model('User').findOne({ email }).select('_id');
    if (!user) return false;
 
    
    const allowed = await this.exists({
        _id: roomId,
        $or: [{ owner: user._id }, { shared: user._id }],
    });
 
    return Boolean(allowed);
};
canvasschema.statics.getsharedcandites = async function (email, id) {
    try {
        const user = await mongoose.model('User').findOne({ email });
        console.log("user", user);
        if (!user) {
            const err = new Error("User not found");
            err.status = 404;
            throw err;
        }

        // the id and name must belong to the same canvas
        const canvas = mongoose.isValidObjectId(id)
            ? await this.findOne({ _id: id, }).populate('shared', 'email')
            : null;

        if (!canvas) {
            const err = new Error("Canvas not found");
            err.status = 404;
            throw err;
        }

        // only the board owner may see who the board is shared with
        if (!user._id.equals(canvas.owner)) {
            const err = new Error("Only the board owner can view shared users");
            err.status = 403;
            throw err;
        }
console.log(canvas.shared.map((u) => u.email));
        // list of emails, e.g. ["a@x.com", "b@x.com"]
        return canvas.shared.map((u) => u.email);
    }
    catch (error) {
        // keep deliberate errors (403 / 404) as they are
        if (error.status) throw error;
        throw new Error(`Error fetching shared users: ${error.message}`);
    }
}
canvasschema.statics.removeshareduser = async function (email, id, shareemail) {
    try {
        const user = await mongoose.model('User').findOne({ email });
        const canvas = await this.findById(id);

        if (!canvas) {
            const err = new Error("Canvas not found");
            err.status = 404;
            throw err;
        }
        if (!user) {
            const err = new Error("User not found");
            err.status = 404;
            throw err;
        }

        // only the board owner may remove someone
        if (!user._id.equals(canvas.owner)) {
            const err = new Error("Only the board owner can remove shared users");
            err.status = 403;
            throw err;
        }

        const shareuser = await mongoose.model('User').findOne({ email: shareemail });
        if (!shareuser) {
            const err = new Error("User to remove not found");
            err.status = 404;
            throw err;
        }

        await this.findByIdAndUpdate(id, { $pull: { shared: shareuser._id } });
        return;
    }
    catch (error) {
        // keep deliberate errors (403 / 404) as they are
        if (error.status) throw error;
        throw new Error(`Error removing shared user: ${error.message}`);
    }
}

const canvas = mongoose.model('canvas', canvasschema);
module.exports = canvas;
 
