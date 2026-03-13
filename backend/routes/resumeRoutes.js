const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Resume = require('../models/Resume');
const Analysis = require('../models/Analysis');
const { parseResume } = require('../services/parserService');
const { analyzeResume } = require('../services/groqService');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, '../uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/msword'
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only PDF and DOCX files are allowed.'), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

/**
 * @route   POST /api/resume/upload
 * @desc    Upload and parse a resume
 * @access  Public
 */
router.post('/upload', upload.single('resume'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const filePath = req.file.path;
        const mimeType = req.file.mimetype;

        // Parse the resume
        const extractedText = await parseResume(filePath, mimeType);

        if (!extractedText || extractedText.length < 50) {
            // Clean up uploaded file
            fs.unlinkSync(filePath);
            return res.status(400).json({
                success: false,
                message: 'Could not extract enough text from the resume. Please ensure the file is not corrupted.'
            });
        }

        // Save resume to database
        const resume = new Resume({
            filename: req.file.filename,
            originalName: req.file.originalname,
            extractedText,
            fileSize: req.file.size,
            mimeType
        });

        await resume.save();

        // Clean up uploaded file after processing
        fs.unlinkSync(filePath);

        res.status(201).json({
            success: true,
            message: 'Resume uploaded and parsed successfully',
            data: {
                resumeId: resume._id,
                filename: resume.originalName,
                textLength: extractedText.length,
                preview: extractedText.substring(0, 500) + '...'
            }
        });
    } catch (error) {
        console.error('Upload Error:', error);

        // Clean up file if exists
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        res.status(500).json({
            success: false,
            message: error.message || 'Failed to process resume'
        });
    }
});

/**
 * @route   POST /api/resume/analyze/:resumeId
 * @desc    Analyze a parsed resume
 * @access  Public
 */
router.post('/analyze/:resumeId', async (req, res) => {
    try {
        const { resumeId } = req.params;
        const { jobDescription } = req.body;

        // Find the resume
        const resume = await Resume.findById(resumeId);
        if (!resume) {
            return res.status(404).json({
                success: false,
                message: 'Resume not found'
            });
        }

        // Analyze using Groq AI
        const analysisResult = await analyzeResume(
            resume.extractedText,
            jobDescription || null
        );

        // Save analysis to database
        const analysis = new Analysis({
            resumeId: resume._id,
            overallScore: analysisResult.overallScore,
            grade: analysisResult.grade,
            sectionScores: analysisResult.sectionScores,
            strengths: analysisResult.strengths || [],
            weaknesses: analysisResult.weaknesses || [],
            suggestions: analysisResult.suggestions || [],
            missingSections: analysisResult.missingSections || [],
            atsCompatibility: analysisResult.atsCompatibility || { score: 0, issues: [] },
            jobMatch: jobDescription ? analysisResult.jobMatch : null
        });

        await analysis.save();

        res.json({
            success: true,
            message: 'Resume analyzed successfully',
            data: {
                analysisId: analysis._id,
                resumeId: resume._id,
                filename: resume.originalName,
                ...analysisResult
            }
        });
    } catch (error) {
        console.error('Analysis Error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to analyze resume'
        });
    }
});

/**
 * @route   POST /api/resume/upload-and-analyze
 * @desc    Upload, parse, and analyze resume in one step
 * @access  Public
 */
router.post('/upload-and-analyze', upload.single('resume'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const filePath = req.file.path;
        const mimeType = req.file.mimetype;
        const jobDescription = req.body.jobDescription || null;

        // Parse the resume
        const extractedText = await parseResume(filePath, mimeType);

        if (!extractedText || extractedText.length < 50) {
            fs.unlinkSync(filePath);
            return res.status(400).json({
                success: false,
                message: 'Could not extract enough text from the resume.'
            });
        }

        // Save resume to database
        const resume = new Resume({
            filename: req.file.filename,
            originalName: req.file.originalname,
            extractedText,
            fileSize: req.file.size,
            mimeType
        });
        await resume.save();

        // Clean up uploaded file
        fs.unlinkSync(filePath);

        // Analyze using Groq AI
        const analysisResult = await analyzeResume(extractedText, jobDescription);

        // Save analysis
        const analysis = new Analysis({
            resumeId: resume._id,
            overallScore: analysisResult.overallScore,
            grade: analysisResult.grade,
            sectionScores: analysisResult.sectionScores,
            strengths: analysisResult.strengths || [],
            weaknesses: analysisResult.weaknesses || [],
            suggestions: analysisResult.suggestions || [],
            missingSections: analysisResult.missingSections || [],
            atsCompatibility: analysisResult.atsCompatibility || { score: 0, issues: [] },
            jobMatch: jobDescription ? analysisResult.jobMatch : null
        });
        await analysis.save();

        res.json({
            success: true,
            message: 'Resume uploaded and analyzed successfully',
            data: {
                analysisId: analysis._id,
                resumeId: resume._id,
                filename: resume.originalName,
                ...analysisResult
            }
        });
    } catch (error) {
        console.error('Upload & Analyze Error:', error);

        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        res.status(500).json({
            success: false,
            message: error.message || 'Failed to process resume'
        });
    }
});

/**
 * @route   GET /api/resume/history
 * @desc    Get all analysis history
 * @access  Public
 */
router.get('/history', async (req, res) => {
    try {
        const analyses = await Analysis.find()
            .populate('resumeId', 'originalName uploadedAt')
            .sort({ analyzedAt: -1 })
            .limit(20);

        res.json({
            success: true,
            data: analyses
        });
    } catch (error) {
        console.error('History Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch history'
        });
    }
});

/**
 * @route   GET /api/resume/analysis/:analysisId
 * @desc    Get specific analysis by ID
 * @access  Public
 */
router.get('/analysis/:analysisId', async (req, res) => {
    try {
        const analysis = await Analysis.findById(req.params.analysisId)
            .populate('resumeId', 'originalName extractedText uploadedAt');

        if (!analysis) {
            return res.status(404).json({
                success: false,
                message: 'Analysis not found'
            });
        }

        res.json({
            success: true,
            data: analysis
        });
    } catch (error) {
        console.error('Get Analysis Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch analysis'
        });
    }
});

module.exports = router;
