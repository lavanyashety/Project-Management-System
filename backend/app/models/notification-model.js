const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const notificationSchema = new Schema({
    message: { type: String, required: true },
    recipient: { type: Schema.Types.ObjectId, ref: "User", required: true },
    isRead: { type: Boolean, default: false },
    refId: { type: Schema.Types.ObjectId },
    refType: { type: String, enum: ['task', 'project', 'member', 'other'], default: 'other' }
}, { timestamps: true });

module.exports = model('Notification', notificationSchema);