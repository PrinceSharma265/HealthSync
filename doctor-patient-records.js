// Doctor Patient Records View JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const filesContainer = document.getElementById('filesContainer');
    const emptyState = document.getElementById('emptyState');
    const patientName = document.getElementById('patientName');
    const patientDetails = document.getElementById('patientDetails');
    const hamburgerToggle = document.getElementById('hamburgerToggle');
    const hamburgerNav = document.getElementById('hamburgerNav');
    const previewModal = document.getElementById('previewModal');
    const previewTitle = document.getElementById('previewTitle');
    const previewBody = document.getElementById('previewBody');
    const previewClose = document.getElementById('previewClose');
    const closePreview = document.getElementById('closePreview');
    const downloadFromPreview = document.getElementById('downloadFromPreview');

    let patientRecords = [];
    let currentPreviewFile = null;

    // Initialize page
    loadPatientRecords();
    loadPatientInfo();

    // Hamburger menu toggle
    if (hamburgerToggle && hamburgerNav) {
        hamburgerToggle.addEventListener('click', () => {
            hamburgerNav.classList.toggle('active');
            hamburgerToggle.classList.toggle('active');
        });
    }

    // Preview modal events
    previewClose.addEventListener('click', closePreviewModal);
    closePreview.addEventListener('click', closePreviewModal);
    downloadFromPreview.addEventListener('click', downloadCurrentFile);

    // Close modal when clicking outside
    previewModal.addEventListener('click', (e) => {
        if (e.target === previewModal) {
            closePreviewModal();
        }
    });

    // Close modal with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && previewModal.classList.contains('show')) {
            closePreviewModal();
        }
    });

    function loadPatientInfo() {
        // Get patient info from URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const patientId = urlParams.get('patientId') || '1';
        
        // Try to get patient info from localStorage (from patient's userData)
        const userData = localStorage.getItem('userData');
        if (userData) {
            try {
                const patient = JSON.parse(userData);
                patientName.textContent = `${patient.firstName} ${patient.lastName}`;
                patientDetails.textContent = `${patient.gender || 'Not specified'}, ${patient.age || 'Unknown'} years • ${patient.email}`;
                return;
            } catch (e) {
                console.error('Error parsing user data:', e);
            }
        }
        
        // Fallback to sample data if no user data found
        const samplePatient = {
            id: patientId,
            name: 'Patient',
            email: 'patient@example.com',
            age: 'Unknown',
            gender: 'Not specified'
        };

        patientName.textContent = samplePatient.name;
        patientDetails.textContent = `${samplePatient.gender}, ${samplePatient.age} years • ${samplePatient.email}`;
    }

    function loadPatientRecords() {
        // Get patient ID from URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const patientId = urlParams.get('patientId') || '1';
        
        // Load actual patient records from localStorage
        // In a real app, this would fetch from the server based on patientId
        const stored = localStorage.getItem('medicalRecords');
        if (stored) {
            try {
                const files = JSON.parse(stored);
                patientRecords = files.map(fileData => ({
                    id: fileData.id,
                    name: fileData.name,
                    type: fileData.type,
                    size: fileData.size,
                    caption: fileData.caption,
                    uploadDate: fileData.uploadDate,
                    fileData: fileData.fileData // Store base64 data for download
                }));
                renderRecords();
            } catch (e) {
                console.error('Error loading patient records:', e);
                showEmptyState();
            }
        } else {
            showEmptyState();
        }
    }

    function showEmptyState() {
        patientRecords = [];
        renderRecords();
    }

    function renderRecords() {
        if (patientRecords.length === 0) {
            emptyState.style.display = 'block';
            return;
        }

        emptyState.style.display = 'none';
        filesContainer.innerHTML = '';

        patientRecords.forEach(record => {
            const fileCard = createFileCard(record);
            filesContainer.appendChild(fileCard);
        });
    }

    function createFileCard(record) {
        const fileCard = document.createElement('div');
        fileCard.className = 'file-card';
        fileCard.id = `file-${record.id}`;

        const fileIcon = getFileIcon(record.type);
        const fileSize = formatFileSize(record.size);
        const uploadDate = new Date(record.uploadDate).toLocaleDateString();

        fileCard.innerHTML = `
            <div class="file-header">
                <div class="file-icon">
                    <i class="${fileIcon}"></i>
                </div>
                <div class="file-actions">
                    <button class="action-btn view-btn" onclick="viewFile(${record.id})" title="View file">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="action-btn download-btn" onclick="downloadFile(${record.id})" title="Download file">
                        <i class="fas fa-download"></i>
                    </button>
                </div>
            </div>
            <div class="file-name">${record.name}</div>
            <div class="file-size">${fileSize}</div>
            <div class="file-caption">${record.caption}</div>
            <div class="upload-date">Uploaded: ${uploadDate}</div>
        `;

        return fileCard;
    }

    function getFileIcon(fileType) {
        if (fileType.includes('pdf')) return 'fas fa-file-pdf';
        if (fileType.includes('image')) return 'fas fa-file-image';
        if (fileType.includes('word') || fileType.includes('document')) return 'fas fa-file-word';
        return 'fas fa-file';
    }

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    function viewFile(fileId) {
        const record = patientRecords.find(r => r.id === fileId);
        if (!record) return;

        currentPreviewFile = record;
        previewTitle.textContent = record.name;
        
        // Clear previous content
        previewBody.innerHTML = '';

        // Check if we have actual file data
        if (!record.fileData) {
            previewBody.innerHTML = `
                <div class="preview-unsupported">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>File data not available</h3>
                    <p>This file was uploaded before the preview feature was added.</p>
                    <p>Please ask the patient to re-upload the file.</p>
                </div>
            `;
            previewModal.classList.add('show');
            return;
        }

        try {
            // Convert base64 back to File object for preview
            const byteCharacters = atob(record.fileData.split(',')[1]);
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            const file = new File([byteArray], record.name, { type: record.type });
            
            // Create file URL for preview
            const fileUrl = URL.createObjectURL(file);
            
            if (record.type.startsWith('image/')) {
                // Preview image
                const img = document.createElement('img');
                img.src = fileUrl;
                img.className = 'preview-image';
                img.alt = record.name;
                previewBody.appendChild(img);
            } else if (record.type === 'application/pdf') {
                // Preview PDF
                const iframe = document.createElement('iframe');
                iframe.src = fileUrl;
                iframe.className = 'preview-pdf';
                previewBody.appendChild(iframe);
            } else {
                // Unsupported file type
                previewBody.innerHTML = `
                    <div class="preview-unsupported">
                        <i class="fas fa-file"></i>
                        <h3>Preview not available</h3>
                        <p>This file type cannot be previewed in the browser.</p>
                        <p>Click download to view the file.</p>
                    </div>
                `;
            }

            // Show modal
            previewModal.classList.add('show');
        } catch (e) {
            console.error('Error creating file preview:', e);
            previewBody.innerHTML = `
                <div class="preview-unsupported">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Error loading file</h3>
                    <p>There was an error loading the file for preview.</p>
                    <p>Please try downloading the file instead.</p>
                </div>
            `;
            previewModal.classList.add('show');
        }
    }

    function downloadFile(fileId) {
        const record = patientRecords.find(r => r.id === fileId);
        if (!record) return;

        // Check if we have actual file data
        if (!record.fileData) {
            alert('File data not available. This file was uploaded before the download feature was added. Please ask the patient to re-upload the file.');
            return;
        }

        try {
            // Convert base64 back to File object for download
            const byteCharacters = atob(record.fileData.split(',')[1]);
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            const file = new File([byteArray], record.name, { type: record.type });
            
            // Create download link
            const fileUrl = URL.createObjectURL(file);
            const link = document.createElement('a');
            link.href = fileUrl;
            link.download = record.name;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            // Clean up URL
            setTimeout(() => URL.revokeObjectURL(fileUrl), 100);
        } catch (e) {
            console.error('Error downloading file:', e);
            alert('Error downloading file. Please try again.');
        }
    }

    function downloadCurrentFile() {
        if (currentPreviewFile) {
            downloadFile(currentPreviewFile.id);
        }
    }

    function closePreviewModal() {
        previewModal.classList.remove('show');
        currentPreviewFile = null;
    }

    function goBack() {
        // Go back to doctor appointments page
        window.location.href = 'doctor.html#appointments';
    }

    // Make functions globally available
    window.viewFile = viewFile;
    window.downloadFile = downloadFile;
    window.goBack = goBack;

    console.log('Doctor Patient Records page loaded successfully!');
});
