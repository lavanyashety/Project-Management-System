const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const userSchema = new Schema({
    username: String,
    email: String,
    password: String,

    role: {
        type: String,
        default: 'user',
        enum: ['admin', 'manager', 'member'] 
    },
    organizationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization"
    },
    avatarUrl: String

}, { timestamps: true });

const User = model('User', userSchema);

module.exports = User;
