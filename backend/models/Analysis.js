const mongoose = require('mongoose');

const AnalysisSchema = new mongoose.Schema({
    resumeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Resume',
        required: true
    },
    overallScore: {
        type: Number,
        required: true,
        min: 0,
        max: 100
    },
    grade: {
        type: String,
        required: true
    },
    sectionScores: {
        content: { type: Number, min: 0, max: 100 },
        formatting: { type: Number, min: 0, max: 100 },
        keywords: { type: Number, min: 0, max: 100 },
        experience: { type: Number, min: 0, max: 100 }
    },
    strengths: [{
        type: String
    }],
    weaknesses: [{
        type: String
    }],
    suggestions: [{
        category: String,
        issue: String,
        recommendation: String,
        priority: {
            type: String,
            enum: ['high', 'medium', 'low']
        }
    }],
    missingSections: [{
        type: String
    }],
    jobMatch: {
        jobDescription: String,
        matchScore: Number,
        matchingSkills: [String],
        missingSkills: [String],
        recommendations: [String]
    },
    atsCompatibility: {
        score: Number,
        issues: [String]
    },
    analyzedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Analysis', AnalysisSchema);
