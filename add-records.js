// Add Records Page JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const filesContainer = document.getElementById('filesContainer');
    const emptyState = document.getElementById('emptyState');
    const actionsBar = document.getElementById('actionsBar');
    const fileCount = document.getElementById('fileCount');
    const saveBtn = document.getElementById('saveBtn');
    const hamburgerToggle = document.getElementById('hamburgerToggle');
    const hamburgerNav = document.getElementById('hamburgerNav');
    const previewModal = document.getElementById('previewModal');
    const previewTitle = document.getElementById('previewTitle');
    const previewBody = document.getElementById('previewBody');
    const previewClose = document.getElementById('previewClose');
    const closePreview = document.getElementById('closePreview');
    const downloadFromPreview = document.getElementById('downloadFromPreview');

    let uploadedFiles = [];
    let fileIdCounter = 0;
    let currentPreviewFile = null;

    // Initialize page
    loadStoredFiles();
    updateUI();

    // Hamburger menu toggle
    if (hamburgerToggle && hamburgerNav) {
        hamburgerToggle.addEventListener('click', () => {
            hamburgerNav.classList.toggle('active');
            hamburgerToggle.classList.toggle('active');
        });
    }

    // Upload area click
    uploadArea.addEventListener('click', () => {
        fileInput.click();
    });

    // File input change
    fileInput.addEventListener('change', handleFileSelect);

    // Drag and drop events
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        const files = Array.from(e.dataTransfer.files);
        handleFiles(files);
    });

    // Save button
    saveBtn.addEventListener('click', saveAllRecords);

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

    function handleFileSelect(e) {
        const files = Array.from(e.target.files);
        handleFiles(files);
        // Reset input
        e.target.value = '';
    }

    function handleFiles(files) {
        files.forEach(file => {
            if (validateFile(file)) {
                addFile(file);
            }
        });
    }

    function validateFile(file) {
        const allowedTypes = [
            'application/pdf',
            'image/jpeg',
            'image/jpg',
            'image/png',
            'image/gif',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ];

        const maxSize = 10 * 1024 * 1024; // 10MB

        if (!allowedTypes.includes(file.type)) {
            alert(`File type not supported: ${file.name}\nSupported types: PDF, JPG, PNG, GIF, DOC, DOCX`);
            return false;
        }

        if (file.size > maxSize) {
            alert(`File too large: ${file.name}\nMaximum size: 10MB`);
            return false;
        }

        return true;
    }

    function addFile(file) {
        const fileId = ++fileIdCounter;
        
        // Convert file to base64 for storage
        const reader = new FileReader();
        reader.onload = function(e) {
            const fileData = {
                id: fileId,
                file: file,
                caption: '',
                uploadDate: new Date().toISOString(),
                isEditing: false,
                fileData: e.target.result // Store base64 data
            };

            uploadedFiles.push(fileData);
            renderFileCard(fileData);
            updateUI();
            saveToLocalStorage();
        };
        reader.readAsDataURL(file);
    }

    function renderFileCard(fileData) {
        const fileCard = document.createElement('div');
        fileCard.className = 'file-card';
        fileCard.id = `file-${fileData.id}`;

        const fileIcon = getFileIcon(fileData.file.type);
        const fileSize = formatFileSize(fileData.file.size);

        fileCard.innerHTML = `
            <div class="file-header">
                <div class="file-icon">
                    <i class="${fileIcon}"></i>
                </div>
                <div class="file-actions">
                    <button class="action-btn view-btn" onclick="viewFile(${fileData.id})" title="View file">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="action-btn download-btn" onclick="downloadFile(${fileData.id})" title="Download file">
                        <i class="fas fa-download"></i>
                    </button>
                    <button class="action-btn edit-btn" onclick="toggleEdit(${fileData.id})" title="Edit caption">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete-btn" onclick="removeFile(${fileData.id})" title="Remove file">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="file-name">${fileData.file.name}</div>
            <div class="file-size">${fileSize}</div>
            <textarea 
                class="file-caption ${fileData.isEditing ? '' : 'readonly'}" 
                placeholder="Add a caption for this file..."
                ${fileData.isEditing ? '' : 'readonly'}
                onblur="saveCaption(${fileData.id}, this.value)"
                onkeypress="handleCaptionKeypress(event, ${fileData.id}, this.value)"
            >${fileData.caption}</textarea>
        `;

        // Insert before empty state or at the end
        if (emptyState.style.display !== 'none') {
            emptyState.style.display = 'none';
        }
        filesContainer.appendChild(fileCard);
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

    function toggleEdit(fileId) {
        const fileData = uploadedFiles.find(f => f.id === fileId);
        if (fileData) {
            fileData.isEditing = !fileData.isEditing;
            const textarea = document.querySelector(`#file-${fileId} .file-caption`);
            if (textarea) {
                textarea.classList.toggle('readonly');
                textarea.readOnly = !fileData.isEditing;
                if (fileData.isEditing) {
                    textarea.focus();
                    textarea.select();
                }
            }
        }
    }

    function saveCaption(fileId, caption) {
        const fileData = uploadedFiles.find(f => f.id === fileId);
        if (fileData) {
            fileData.caption = caption;
            fileData.isEditing = false;
            const textarea = document.querySelector(`#file-${fileId} .file-caption`);
            if (textarea) {
                textarea.classList.add('readonly');
                textarea.readOnly = true;
            }
            saveToLocalStorage();
        }
    }

    function handleCaptionKeypress(event, fileId, caption) {
        if (event.key === 'Enter' && event.ctrlKey) {
            event.preventDefault();
            saveCaption(fileId, caption);
        }
    }

    function removeFile(fileId) {
        if (confirm('Are you sure you want to remove this file?')) {
            uploadedFiles = uploadedFiles.filter(f => f.id !== fileId);
            const fileCard = document.getElementById(`file-${fileId}`);
            if (fileCard) {
                fileCard.remove();
            }
            updateUI();
            saveToLocalStorage();
        }
    }

    function viewFile(fileId) {
        const fileData = uploadedFiles.find(f => f.id === fileId);
        if (!fileData) return;

        currentPreviewFile = fileData;
        previewTitle.textContent = fileData.file.name;
        
        // Clear previous content
        previewBody.innerHTML = '';

        // Check if we have actual file data
        if (!fileData.fileData || !(fileData.file instanceof File)) {
            previewBody.innerHTML = `
                <div class="preview-unsupported">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>File data not available</h3>
                    <p>This file was uploaded before the preview feature was added.</p>
                    <p>Please re-upload the file to enable preview functionality.</p>
                </div>
            `;
            previewModal.classList.add('show');
            return;
        }

        try {
            // Create file URL for preview
            const fileUrl = URL.createObjectURL(fileData.file);
            
            if (fileData.file.type.startsWith('image/')) {
                // Preview image
                const img = document.createElement('img');
                img.src = fileUrl;
                img.className = 'preview-image';
                img.alt = fileData.file.name;
                previewBody.appendChild(img);
            } else if (fileData.file.type === 'application/pdf') {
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
            console.error('Error creating file URL:', e);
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
        const fileData = uploadedFiles.find(f => f.id === fileId);
        if (!fileData) return;

        // Check if we have actual file data
        if (!fileData.fileData || !(fileData.file instanceof File)) {
            alert('File data not available. This file was uploaded before the download feature was added. Please re-upload the file.');
            return;
        }

        try {
            // Create download link
            const fileUrl = URL.createObjectURL(fileData.file);
            const link = document.createElement('a');
            link.href = fileUrl;
            link.download = fileData.file.name;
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
        
        // Clean up any object URLs
        const iframe = previewBody.querySelector('iframe');
        const img = previewBody.querySelector('img');
        if (iframe) {
            URL.revokeObjectURL(iframe.src);
        }
        if (img) {
            URL.revokeObjectURL(img.src);
        }
    }

    function updateUI() {
        const hasFiles = uploadedFiles.length > 0;
        
        if (hasFiles) {
            emptyState.style.display = 'none';
            actionsBar.style.display = 'flex';
            fileCount.textContent = `${uploadedFiles.length} file${uploadedFiles.length !== 1 ? 's' : ''} uploaded`;
        } else {
            emptyState.style.display = 'block';
            actionsBar.style.display = 'none';
        }
    }

    function saveAllRecords() {
        if (uploadedFiles.length === 0) {
            alert('No files to save');
            return;
        }

        // Show loading state
        const originalText = saveBtn.innerHTML;
        saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
        saveBtn.disabled = true;

        // Simulate save process
        setTimeout(() => {
            saveToLocalStorage();
            alert(`Successfully saved ${uploadedFiles.length} file${uploadedFiles.length !== 1 ? 's' : ''}!`);
            
            // Reset button
            saveBtn.innerHTML = originalText;
            saveBtn.disabled = false;
        }, 1500);
    }

    function saveToLocalStorage() {
        const filesToSave = uploadedFiles.map(f => ({
            id: f.id,
            name: f.file.name,
            type: f.file.type,
            size: f.file.size,
            caption: f.caption,
            uploadDate: f.uploadDate,
            fileData: f.fileData || null // Store base64 data if available
        }));

        localStorage.setItem('medicalRecords', JSON.stringify(filesToSave));
        console.log('Medical records saved to localStorage');
    }

    function loadStoredFiles() {
        const stored = localStorage.getItem('medicalRecords');
        if (stored) {
            try {
                const files = JSON.parse(stored);
                files.forEach(fileData => {
                    if (fileData.fileData) {
                        try {
                            // Convert base64 back to File object
                            const byteCharacters = atob(fileData.fileData.split(',')[1]);
                            const byteNumbers = new Array(byteCharacters.length);
                            for (let i = 0; i < byteCharacters.length; i++) {
                                byteNumbers[i] = byteCharacters.charCodeAt(i);
                            }
                            const byteArray = new Uint8Array(byteNumbers);
                            const file = new File([byteArray], fileData.name, { type: fileData.type });
                            
                            const fileObj = {
                                id: fileData.id,
                                file: file,
                                caption: fileData.caption,
                                uploadDate: fileData.uploadDate,
                                isEditing: false,
                                fileData: fileData.fileData
                            };
                            
                            uploadedFiles.push(fileObj);
                            renderFileCard(fileObj);
                        } catch (e) {
                            console.error('Error converting file from base64:', e);
                            // Create a mock file for display only
                            const mockFile = {
                                name: fileData.name,
                                type: fileData.type,
                                size: fileData.size
                            };
                            
                            const fileObj = {
                                id: fileData.id,
                                file: mockFile,
                                caption: fileData.caption,
                                uploadDate: fileData.uploadDate,
                                isEditing: false,
                                fileData: null
                            };
                            
                            uploadedFiles.push(fileObj);
                            renderFileCard(fileObj);
                        }
                    } else {
                        // Fallback for old data without base64
                        const mockFile = {
                            name: fileData.name,
                            type: fileData.type,
                            size: fileData.size
                        };
                        
                        const fileObj = {
                            id: fileData.id,
                            file: mockFile,
                            caption: fileData.caption,
                            uploadDate: fileData.uploadDate,
                            isEditing: false,
                            fileData: null
                        };
                        
                        uploadedFiles.push(fileObj);
                        renderFileCard(fileObj);
                    }
                });
                
                // Update counter to avoid ID conflicts
                fileIdCounter = Math.max(...files.map(f => f.id), 0);
            } catch (e) {
                console.error('Error loading stored files:', e);
            }
        }
    }

    // Make functions globally available
    window.toggleEdit = toggleEdit;
    window.saveCaption = saveCaption;
    window.handleCaptionKeypress = handleCaptionKeypress;
    window.removeFile = removeFile;
    window.viewFile = viewFile;
    window.downloadFile = downloadFile;

    console.log('Add Records page loaded successfully!');
});
