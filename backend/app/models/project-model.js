const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const projectSchema = new Schema({
    name: String,
    description: String,
    dueDate: Date,
    status: { 
        type: String, 
        enum: ['active', 'completed', 'on-hold'], 
        default: 'active' 
    },
    organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true },
    managerId: { type: Schema.Types.ObjectId, ref: "User", required: true }, 
    teamMembers: [{ type: Schema.Types.ObjectId, ref: "User" }] 
}, { timestamps: true });

module.exports = model('Project', projectSchema);
