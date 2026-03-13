/**
 * AI Resume Analyzer - Frontend Application
 * Handles file upload, API communication, and results display
 */

// API Configuration
const API_BASE_URL = '/api/resume';

// DOM Elements
const uploadZone = document.getElementById('uploadZone');
const fileInput = document.getElementById('fileInput');
const filePreview = document.getElementById('filePreview');
const fileName = document.getElementById('fileName');
const fileSize = document.getElementById('fileSize');
const removeFile = document.getElementById('removeFile');
const jobDescription = document.getElementById('jobDescription');
const analyzeBtn = document.getElementById('analyzeBtn');
const uploadSection = document.getElementById('uploadSection');
const loadingSection = document.getElementById('loadingSection');
const loadingMessage = document.getElementById('loadingMessage');
const progressFill = document.getElementById('progressFill');
const resultsSection = document.getElementById('resultsSection');
const newAnalysisBtn = document.getElementById('newAnalysisBtn');

// State
let selectedFile = null;

// ============================================
// File Upload Handling
// ============================================

// Click to upload
uploadZone.addEventListener('click', () => fileInput.click());

// File input change
fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) handleFileSelect(file);
});

// Drag and drop
uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.classList.add('drag-over');
});

uploadZone.addEventListener('dragleave', () => {
    uploadZone.classList.remove('drag-over');
});

uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
});

// Handle file selection
function handleFileSelect(file) {
    // Validate file type
    const validTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/msword'
    ];

    if (!validTypes.includes(file.type)) {
        showError('Invalid file type. Please upload a PDF or DOCX file.');
        return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
        showError('File too large. Maximum size is 5MB.');
        return;
    }

    selectedFile = file;

    // Update UI
    fileName.textContent = file.name;
    fileSize.textContent = formatFileSize(file.size);
    uploadZone.style.display = 'none';
    filePreview.style.display = 'block';
    analyzeBtn.disabled = false;
}

// Remove file
removeFile.addEventListener('click', () => {
    selectedFile = null;
    fileInput.value = '';
    uploadZone.style.display = 'flex';
    filePreview.style.display = 'none';
    analyzeBtn.disabled = true;
});

// Format file size
function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

// ============================================
// Analysis
// ============================================

analyzeBtn.addEventListener('click', async () => {
    if (!selectedFile) return;

    // Show loading
    uploadSection.style.display = 'none';
    loadingSection.style.display = 'block';
    resultsSection.style.display = 'none';

    // Animate loading
    animateLoading();

    try {
        const formData = new FormData();
        formData.append('resume', selectedFile);

        if (jobDescription.value.trim()) {
            formData.append('jobDescription', jobDescription.value.trim());
        }

        const response = await fetch(`${API_BASE_URL}/upload-and-analyze`, {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || 'Analysis failed');
        }

        // Show results
        displayResults(data.data);

    } catch (error) {
        console.error('Analysis error:', error);
        showError(error.message || 'Failed to analyze resume. Please try again.');
        resetToUpload();
    }
});

// Animate loading states
function animateLoading() {
    const messages = [
        'Extracting text content',
        'Analyzing resume structure',
        'Evaluating content quality',
        'Checking ATS compatibility',
        'Generating smart suggestions',
        'Finalizing analysis'
    ];

    let index = 0;
    let progress = 0;

    const messageInterval = setInterval(() => {
        if (index < messages.length) {
            loadingMessage.textContent = messages[index];
            index++;
        }
    }, 2000);

    const progressInterval = setInterval(() => {
        if (progress < 90) {
            progress += Math.random() * 15;
            progressFill.style.width = Math.min(progress, 90) + '%';
        }
    }, 500);

    // Store intervals for cleanup
    window.loadingIntervals = { messageInterval, progressInterval };
}

// Clear loading intervals
function clearLoadingIntervals() {
    if (window.loadingIntervals) {
        clearInterval(window.loadingIntervals.messageInterval);
        clearInterval(window.loadingIntervals.progressInterval);
    }
    progressFill.style.width = '100%';
}

// ============================================
// Display Results
// ============================================

function displayResults(data) {
    clearLoadingIntervals();

    // Hide loading, show results
    loadingSection.style.display = 'none';
    resultsSection.style.display = 'flex';

    // Animate main score
    animateScore(data.overallScore, data.grade);

    // Section scores
    animateSectionScore('contentScore', data.sectionScores?.content || 0);
    animateSectionScore('formattingScore', data.sectionScores?.formatting || 0);
    animateSectionScore('keywordsScore', data.sectionScores?.keywords || 0);
    animateSectionScore('experienceScore', data.sectionScores?.experience || 0);

    // ATS Compatibility
    displayATS(data.atsCompatibility);

    // Job Match (if available)
    if (data.jobMatch) {
        displayJobMatch(data.jobMatch);
    } else {
        document.getElementById('jobMatchCard').style.display = 'none';
    }

    // Strengths
    displayList('strengthsList', data.strengths || []);

    // Weaknesses
    displayList('weaknessesList', data.weaknesses || []);

    // Missing Sections
    displayMissingSections(data.missingSections || []);

    // Suggestions
    displaySuggestions(data.suggestions || []);
}

// Animate main score ring
function animateScore(score, grade) {
    const scoreValue = document.getElementById('overallScore');
    const scoreGrade = document.getElementById('overallGrade');
    const scoreProgress = document.getElementById('scoreProgress');

    // Create gradient definition if not exists
    let svg = scoreProgress.closest('svg');
    if (!svg.querySelector('defs')) {
        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
        gradient.id = 'scoreGradient';
        gradient.innerHTML = `
            <stop offset="0%" stop-color="#6366f1"/>
            <stop offset="100%" stop-color="#8b5cf6"/>
        `;
        defs.appendChild(gradient);
        svg.insertBefore(defs, svg.firstChild);
    }

    // Animate number
    let current = 0;
    const duration = 1500;
    const start = performance.now();

    function animate(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);

        // Easing function
        const eased = 1 - Math.pow(1 - progress, 3);
        current = Math.round(score * eased);

        scoreValue.textContent = current;

        // Animate circle
        const circumference = 339.292;
        const offset = circumference - (circumference * (score / 100) * eased);
        scoreProgress.style.strokeDashoffset = offset;

        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            scoreGrade.textContent = grade;
        }
    }

    requestAnimationFrame(animate);
}

// Animate section scores
function animateSectionScore(elementId, score) {
    const element = document.getElementById(elementId);
    const valueEl = element.querySelector('.mini-value');
    const progressEl = element.querySelector('.mini-progress');

    let current = 0;
    const duration = 1200;
    const start = performance.now();

    function animate(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);

        current = Math.round(score * eased);
        valueEl.textContent = current;
        progressEl.style.setProperty('--progress', current);

        if (progress < 1) {
            requestAnimationFrame(animate);
        }
    }

    requestAnimationFrame(animate);
}

// Display ATS info
function displayATS(ats) {
    const atsScore = document.getElementById('atsScore');
    const atsIssues = document.getElementById('atsIssues');

    atsScore.textContent = (ats?.score || 0) + '%';
    atsIssues.innerHTML = '';

    if (ats?.issues && ats.issues.length > 0) {
        ats.issues.forEach(issue => {
            const tag = document.createElement('span');
            tag.className = 'ats-issue';
            tag.textContent = issue;
            atsIssues.appendChild(tag);
        });
    } else {
        atsIssues.innerHTML = '<span style="color: var(--secondary);">✓ No ATS issues detected</span>';
    }
}

// Display job match
function displayJobMatch(jobMatch) {
    const card = document.getElementById('jobMatchCard');
    const matchScore = document.getElementById('matchScore');
    const matchingSkills = document.getElementById('matchingSkills');
    const missingSkills = document.getElementById('missingSkills');
    const matchRecommendations = document.getElementById('matchRecommendations');

    card.style.display = 'block';
    matchScore.textContent = (jobMatch.matchScore || 0) + '%';

    // Matching skills
    matchingSkills.innerHTML = '';
    (jobMatch.matchingSkills || []).forEach(skill => {
        const tag = document.createElement('span');
        tag.className = 'skill-tag';
        tag.textContent = skill;
        matchingSkills.appendChild(tag);
    });

    // Missing skills
    missingSkills.innerHTML = '';
    (jobMatch.missingSkills || []).forEach(skill => {
        const tag = document.createElement('span');
        tag.className = 'skill-tag';
        tag.textContent = skill;
        missingSkills.appendChild(tag);
    });

    // Recommendations
    matchRecommendations.innerHTML = '';
    (jobMatch.recommendations || []).forEach(rec => {
        const div = document.createElement('div');
        div.className = 'match-recommendation';
        div.textContent = rec;
        matchRecommendations.appendChild(div);
    });
}

// Display list (strengths/weaknesses)
function displayList(elementId, items) {
    const list = document.getElementById(elementId);
    list.innerHTML = '';

    if (items.length === 0) {
        list.innerHTML = '<li style="color: var(--text-muted);">None identified</li>';
        return;
    }

    items.forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        list.appendChild(li);
    });
}

// Display missing sections
function displayMissingSections(sections) {
    const card = document.getElementById('missingSectionsCard');
    const list = document.getElementById('missingSectionsList');

    if (sections.length === 0) {
        card.style.display = 'none';
        return;
    }

    card.style.display = 'block';
    list.innerHTML = '';

    sections.forEach(section => {
        const tag = document.createElement('span');
        tag.className = 'missing-section-tag';
        tag.textContent = section;
        list.appendChild(tag);
    });
}

// Display suggestions
function displaySuggestions(suggestions) {
    const list = document.getElementById('suggestionsList');
    list.innerHTML = '';

    if (suggestions.length === 0) {
        list.innerHTML = '<p style="color: var(--text-muted);">No specific suggestions at this time.</p>';
        return;
    }

    suggestions.forEach(suggestion => {
        const item = document.createElement('div');
        item.className = `suggestion-item ${suggestion.priority || 'medium'}`;

        item.innerHTML = `
            <div class="suggestion-header">
                <span class="suggestion-category">${suggestion.category || 'General'}</span>
                <span class="suggestion-priority ${suggestion.priority || 'medium'}">${suggestion.priority || 'medium'}</span>
            </div>
            <div class="suggestion-issue">${suggestion.issue || ''}</div>
            <div class="suggestion-fix"><strong>Fix:</strong> ${suggestion.recommendation || ''}</div>
        `;

        list.appendChild(item);
    });
}

// ============================================
// Utilities
// ============================================

// Show error message
function showError(message) {
    // Create toast notification
    const toast = document.createElement('div');
    toast.className = 'toast error';
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 24px;
        background: rgba(239, 68, 68, 0.9);
        color: white;
        border-radius: 12px;
        font-weight: 500;
        z-index: 9999;
        animation: slideIn 0.3s ease;
        max-width: 400px;
    `;
    toast.textContent = message;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// Reset to upload state
function resetToUpload() {
    clearLoadingIntervals();
    loadingSection.style.display = 'none';
    resultsSection.style.display = 'none';
    uploadSection.style.display = 'flex';
    progressFill.style.width = '0%';
}

// New analysis button
newAnalysisBtn.addEventListener('click', () => {
    selectedFile = null;
    fileInput.value = '';
    jobDescription.value = '';
    uploadZone.style.display = 'flex';
    filePreview.style.display = 'none';
    analyzeBtn.disabled = true;
    resetToUpload();
});

// Add CSS animations for toast
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);
