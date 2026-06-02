const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const taskSchema = new Schema({
    title: { type: String, required: true },
    description: String,

    priority: { 
        type: String, 
        enum: ['low', 'medium', 'high'], 
        default: 'medium' 
    },

    status: { 
        type: String, 
        enum: ['todo', 'in-progress', 'done'], 
        default: 'todo' 
    },

    deadline: Date,

    projectId: { 
        type: Schema.Types.ObjectId, 
        ref: "Project", 
        required: true 
    },

    assignedTo: { 
        type: Schema.Types.ObjectId, 
        ref: "User" 
    },

    organizationId: { 
        type: Schema.Types.ObjectId, 
        ref: "Organization", 
        required: true 
    },

    createdBy: { 
        type: Schema.Types.ObjectId, 
        ref: "User", 
        required: true 
    },
    comments: [
        {
            text: { type: String, required: true },
            authorId: { type: Schema.Types.ObjectId, ref: "User" },
            authorName: String,
            createdAt: { type: Date, default: Date.now }
        }
    ],
    activity: [
        {
            type: { type: String, enum: ['comment', 'status'], required: true },
            text: String,
            status: String,
            authorId: { type: Schema.Types.ObjectId, ref: "User" },
            authorName: String,
            createdAt: { type: Date, default: Date.now }
        }
    ],
    completionSubmission: {
        fileUrl: String,
        fileName: String,
        fileType: String,
        submittedBy: { type: Schema.Types.ObjectId, ref: "User" },
        submittedAt: Date
    }

}, { timestamps: true });

module.exports = model('Task', taskSchema);
