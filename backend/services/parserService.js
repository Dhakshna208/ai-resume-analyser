const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const fs = require('fs');
const path = require('path');

/**
 * Parse PDF file and extract text
 * @param {Buffer} fileBuffer - PDF file buffer
 * @returns {string} Extracted text
 */
const parsePDF = async (fileBuffer) => {
    try {
        const data = await pdfParse(fileBuffer);
        return data.text.trim();
    } catch (error) {
        console.error('PDF Parse Error:', error);
        throw new Error('Failed to parse PDF file');
    }
};

/**
 * Parse DOCX file and extract text
 * @param {Buffer} fileBuffer - DOCX file buffer
 * @returns {string} Extracted text
 */
const parseDOCX = async (fileBuffer) => {
    try {
        const result = await mammoth.extractRawText({ buffer: fileBuffer });
        return result.value.trim();
    } catch (error) {
        console.error('DOCX Parse Error:', error);
        throw new Error('Failed to parse DOCX file');
    }
};

/**
 * Parse resume file based on its type
 * @param {string} filePath - Path to the uploaded file
 * @param {string} mimeType - MIME type of the file
 * @returns {string} Extracted text content
 */
const parseResume = async (filePath, mimeType) => {
    const fileBuffer = fs.readFileSync(filePath);

    if (mimeType === 'application/pdf') {
        return await parsePDF(fileBuffer);
    } else if (
        mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        mimeType === 'application/msword'
    ) {
        return await parseDOCX(fileBuffer);
    } else {
        throw new Error('Unsupported file format. Please upload PDF or DOCX files.');
    }
};

module.exports = { parseResume, parsePDF, parseDOCX };
