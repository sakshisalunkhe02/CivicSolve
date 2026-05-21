const mongoose = require('mongoose');

const IssueSchema = new mongoose.Schema(
{
    title: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    category: {
        type: String,
        required: true
    },

    image: {
        type: String
    },

    status: {
        type: String,
        default: 'Pending'
    },

    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
},
{
    timestamps: true
}
);

module.exports = mongoose.model('Issue', IssueSchema);