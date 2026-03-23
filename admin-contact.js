// Admin Contact Submissions Management
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is admin
    const userData = JSON.parse(localStorage.getItem('userData') || '{}');
    if (userData.profileType !== 'admin') {
        alert('Access denied. Admin privileges required.');
        window.location.href = 'login.html';
        return;
    }

    // Hamburger menu toggle
    const leftHamburgerToggle = document.getElementById('leftHamburgerToggle');
    const leftHamburgerNav = document.getElementById('leftHamburgerNav');
    
    if (leftHamburgerToggle && leftHamburgerNav) {
        leftHamburgerToggle.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            leftHamburgerNav.classList.toggle('active');
            leftHamburgerToggle.classList.toggle('active');
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!leftHamburgerToggle.contains(e.target) && !leftHamburgerNav.contains(e.target)) {
                leftHamburgerNav.classList.remove('active');
                leftHamburgerToggle.classList.remove('active');
            }
        });
    }

    let currentSubmissions = [];
    let currentSubmissionId = null;
    let currentFilters = {
        status: '',
        search: '',
        page: 1
    };

    // Initialize
    loadSubmissions();
    setupEventListeners();

    function setupEventListeners() {
        document.getElementById('statusFilter').addEventListener('change', function() {
            currentFilters.status = this.value;
            currentFilters.page = 1;
            loadSubmissions();
        });

        let searchTimeout;
        document.getElementById('searchInput').addEventListener('input', function() {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                currentFilters.search = this.value;
                currentFilters.page = 1;
                loadSubmissions();
            }, 500);
        });

        // Close modal on outside click
        document.getElementById('submissionModal').addEventListener('click', function(e) {
            if (e.target === this) {
                closeModal();
            }
        });
    }

    async function loadSubmissions() {
        const container = document.getElementById('submissionsContainer');
        container.innerHTML = '<div class="loading"><i class="fas fa-spinner"></i><p>Loading submissions...</p></div>';

        try {
            const params = new URLSearchParams({
                status: currentFilters.status,
                search: currentFilters.search,
                page: currentFilters.page,
                limit: 20
            });

            const response = await fetch(`http://localhost:3001/api/admin/contact-submissions?${params}`, {
                headers: {
                    'user-id': userData.userId
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to load submissions');
            }

            currentSubmissions = data.submissions;
            updateStats(data.stats);
            displaySubmissions(data.submissions);

        } catch (error) {
            console.error('Error loading submissions:', error);
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>Error loading submissions: ${error.message}</p>
                    <button class="btn btn-primary" onclick="loadSubmissions()" style="margin-top: 1rem;">Retry</button>
                </div>
            `;
        }
    }

    function updateStats(stats) {
        document.getElementById('statNew').textContent = stats.new || 0;
        document.getElementById('statRead').textContent = stats.read || 0;
        document.getElementById('statReplied').textContent = stats.replied || 0;
        document.getElementById('statTotal').textContent = stats.total || 0;
    }

    function displaySubmissions(submissions) {
        const container = document.getElementById('submissionsContainer');

        if (submissions.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <p>No submissions found</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="submissions-list">
                ${submissions.map(submission => createSubmissionCard(submission)).join('')}
            </div>
        `;
    }

    function createSubmissionCard(submission) {
        const date = new Date(submission.created_at).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        const preview = submission.message.length > 150 
            ? submission.message.substring(0, 150) + '...' 
            : submission.message;

        return `
            <div class="submission-card ${submission.status}" onclick="viewSubmission(${submission.id})">
                <div class="submission-header">
                    <div class="submission-info">
                        <h3>${escapeHtml(submission.subject)}</h3>
                        <p><strong>${escapeHtml(submission.name)}</strong> &lt;${escapeHtml(submission.email)}&gt;</p>
                    </div>
                    <span class="submission-status ${submission.status}">${submission.status}</span>
                </div>
                <div class="submission-body">
                    <p>${escapeHtml(preview)}</p>
                </div>
                <div class="submission-footer">
                    <span class="submission-date">
                        <i class="fas fa-clock"></i> ${date}
                    </span>
                    <div class="submission-actions" onclick="event.stopPropagation()">
                        <button class="btn btn-sm btn-primary" onclick="viewSubmission(${submission.id})">
                            <i class="fas fa-eye"></i> View
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    window.viewSubmission = async function(id) {
        currentSubmissionId = id;
        const submission = currentSubmissions.find(s => s.id === id);
        
        if (!submission) {
            // Fetch full details
            try {
                const response = await fetch(`http://localhost:3001/api/admin/contact-submissions/${id}`, {
                    headers: {
                        'user-id': userData.userId
                    }
                });
                const data = await response.json();
                if (data.success) {
                    displaySubmissionModal(data.submission);
                }
            } catch (error) {
                console.error('Error fetching submission:', error);
                alert('Failed to load submission details');
            }
        } else {
            displaySubmissionModal(submission);
        }
    };

    function displaySubmissionModal(submission) {
        const modal = document.getElementById('submissionModal');
        const modalBody = document.getElementById('modalBody');

        const date = new Date(submission.created_at).toLocaleString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        modalBody.innerHTML = `
            <div class="detail-row">
                <div class="detail-label">Name</div>
                <div class="detail-value">${escapeHtml(submission.name)}</div>
            </div>
            <div class="detail-row">
                <div class="detail-label">Email</div>
                <div class="detail-value">${escapeHtml(submission.email)}</div>
            </div>
            <div class="detail-row">
                <div class="detail-label">Subject</div>
                <div class="detail-value">${escapeHtml(submission.subject)}</div>
            </div>
            <div class="detail-row">
                <div class="detail-label">Message</div>
                <div class="detail-value message">${escapeHtml(submission.message)}</div>
            </div>
            <div class="detail-row">
                <div class="detail-label">Status</div>
                <div class="detail-value">
                    <span class="submission-status ${submission.status}">${submission.status}</span>
                </div>
            </div>
            <div class="detail-row">
                <div class="detail-label">Submitted</div>
                <div class="detail-value">${date}</div>
            </div>
        `;

        modal.classList.add('active');
    }

    window.closeModal = function() {
        document.getElementById('submissionModal').classList.remove('active');
        currentSubmissionId = null;
    };

    window.markAsRead = async function() {
        if (!currentSubmissionId) return;
        await updateStatus(currentSubmissionId, 'read');
    };

    window.markAsReplied = async function() {
        if (!currentSubmissionId) return;
        await updateStatus(currentSubmissionId, 'replied');
    };

    async function updateStatus(id, status) {
        try {
            const response = await fetch(`http://localhost:3001/api/admin/contact-submissions/${id}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'user-id': userData.userId
                },
                body: JSON.stringify({ status })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to update status');
            }

            alert(`Status updated to ${status} successfully!`);
            closeModal();
            loadSubmissions();

        } catch (error) {
            console.error('Error updating status:', error);
            alert('Failed to update status: ' + error.message);
        }
    }

    window.logout = function() {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.clear();
            window.location.href = 'login.html';
        }
    };

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Make loadSubmissions available globally for retry button
    window.loadSubmissions = loadSubmissions;
});

