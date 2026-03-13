const Groq = require('groq-sdk');

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

/**
 * Analyze resume using Groq AI
 * @param {string} resumeText - Extracted text from resume
 * @param {string} jobDescription - Optional job description for matching
 * @returns {Object} Analysis results
 */
const analyzeResume = async (resumeText, jobDescription = null) => {
    const systemPrompt = `You are an expert resume analyst and career coach. Analyze resumes thoroughly and provide actionable feedback. Always respond in valid JSON format.`;

    let userPrompt = `Analyze the following resume and provide a comprehensive evaluation.

RESUME TEXT:
${resumeText}

${jobDescription ? `JOB DESCRIPTION TO MATCH AGAINST:
${jobDescription}` : ''}

Provide your analysis in the following JSON format ONLY (no markdown, no code blocks, just pure JSON):
{
    "overallScore": <number 0-100>,
    "grade": "<A+/A/A-/B+/B/B-/C+/C/C-/D/F>",
    "sectionScores": {
        "content": <number 0-100>,
        "formatting": <number 0-100>,
        "keywords": <number 0-100>,
        "experience": <number 0-100>
    },
    "strengths": ["<strength1>", "<strength2>", ...],
    "weaknesses": ["<weakness1>", "<weakness2>", ...],
    "suggestions": [
        {
            "category": "<category: Content/Format/Keywords/Experience/ATS>",
            "issue": "<what's wrong>",
            "recommendation": "<how to fix it>",
            "priority": "<high/medium/low>"
        }
    ],
    "missingSections": ["<missing section names>"],
    "atsCompatibility": {
        "score": <number 0-100>,
        "issues": ["<ATS issue1>", "<ATS issue2>"]
    }${jobDescription ? `,
    "jobMatch": {
        "matchScore": <number 0-100>,
        "matchingSkills": ["<skill1>", "<skill2>"],
        "missingSkills": ["<skill1>", "<skill2>"],
        "recommendations": ["<recommendation1>", "<recommendation2>"]
    }` : ''}
}

Be specific, actionable, and constructive in your feedback. Focus on:
1. Content quality and impact of bullet points
2. Use of action verbs and quantifiable achievements
3. Proper formatting and structure
4. Relevant keywords for the industry
5. ATS (Applicant Tracking System) compatibility
${jobDescription ? '6. How well the resume matches the job requirements' : ''}`;

    try {
        const completion = await groq.chat.completions.create({
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.3,
            max_tokens: 4000
        });

        const responseText = completion.choices[0]?.message?.content || '';

        // Parse JSON response
        let analysis;
        try {
            // Try to extract JSON from the response
            const jsonMatch = responseText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                analysis = JSON.parse(jsonMatch[0]);
            } else {
                throw new Error('No JSON found in response');
            }
        } catch (parseError) {
            console.error('JSON Parse Error:', parseError);
            console.log('Raw response:', responseText);
            throw new Error('Failed to parse AI response');
        }

        return analysis;
    } catch (error) {
        console.error('Groq API Error:', error);
        throw error;
    }
};

module.exports = { analyzeResume };
