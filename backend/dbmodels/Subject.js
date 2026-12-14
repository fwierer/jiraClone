const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
    userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name:        { type: String, required: true },
    description: { type: String },
    image:       { type: String },
    color:       { type: String },
    createdAt:   { type: Date, default: Date.now }
});
 
module.exports = mongoose.model('Subject', subjectSchema, 'subjects');