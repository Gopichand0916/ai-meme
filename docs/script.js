// =============================================
// AI MEME & POSTER CREATOR - COMPLETE JAVASCRIPT
// =============================================

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all components
    initNavigation();
    initMemeGenerator();
    initPosterCreator();
    initTemplateGallery();
    initContactForm();
    initFAQ();
    initModals();
    initStatCounters();
});

// =============================================
// NAVIGATION
// =============================================

function initNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('active');
        });

        // Close menu when clicking a link
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });
    }

    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        const navbar = document.querySelector('.navbar');
        if (navbar) {
            navbar.style.background = window.scrollY > 50 
                ? 'rgba(15, 15, 26, 0.98)' 
                : 'rgba(15, 15, 26, 0.95)';
        }
    });
}

// =============================================
// MEME GENERATOR
// =============================================

function initMemeGenerator() {
    const canvas = document.getElementById('memeCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let currentImage = null;
    let memeState = {
        topText: '',
        bottomText: '',
        fontSize: 40,
        fontFamily: 'Impact',
        textColor: '#ffffff',
        outline: true,
        shadow: false
    };

    // Template selection
    const templates = {
        drake: '[i.imgflip.com](https://i.imgflip.com/30b1gx.jpg)',
        distracted: '[i.imgflip.com](https://i.imgflip.com/1ur9b0.jpg)',
        buttons: '[i.imgflip.com](https://i.imgflip.com/1g8my4.jpg)',
        change: '[i.imgflip.com](https://i.imgflip.com/24y43o.jpg)',
        doge: '[i.imgflip.com](https://i.imgflip.com/4t0m5.jpg)',
        success: '[i.imgflip.com](https://i.imgflip.com/1bhk.jpg)'
    };

    // Load default template
    loadTemplate('drake');

    // Template click handlers
    document.querySelectorAll('.template-thumb').forEach(thumb => {
        thumb.addEventListener('click', function() {
            document.querySelectorAll('.template-thumb').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            loadTemplate(this.dataset.template);
        });
    });

    function loadTemplate(templateId) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = function() {
            currentImage = img;
            canvas.width = img.width > 600 ? 600 : img.width;
            canvas.height = (img.height / img.width) * canvas.width;
            drawMeme();
        };
        img.src = templates[templateId] || templates.drake;
    }

    // Upload custom image
    const uploadZone = document.getElementById('memeUpload');
    const fileInput = document.getElementById('memeFileInput');

    if (uploadZone && fileInput) {
        uploadZone.addEventListener('click', () => fileInput.click());
        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.style.borderColor = 'var(--primary)';
        });
        uploadZone.addEventListener('dragleave', () => {
            uploadZone.style.borderColor = '';
        });
        uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.style.borderColor = '';
            const file = e.dataTransfer.files[0];
            if (file && file.type.startsWith('image/')) {
                loadCustomImage(file);
            }
        });
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) loadCustomImage(file);
        });
    }

    function loadCustomImage(file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = new Image();
            img.onload = function() {
                currentImage = img;
                canvas.width = img.width > 600 ? 600 : img.width;
                canvas.height = (img.height / img.width) * canvas.width;
                drawMeme();
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    // Text inputs
    const topTextInput = document.getElementById('topText');
    const bottomTextInput = document.getElementById('bottomText');

    if (topTextInput) {
        topTextInput.addEventListener('input', (e) => {
            memeState.topText = e.target.value.toUpperCase();
            drawMeme();
        });
    }

    if (bottomTextInput) {
        bottomTextInput.addEventListener('input', (e) => {
            memeState.bottomText = e.target.value.toUpperCase();
            drawMeme();
        });
    }

    // Style controls
    const fontFamily = document.getElementById('fontFamily');
    const fontSize = document.getElementById('fontSize');
    const textColor = document.getElementById('textColor');
    const textOutline = document.getElementById('textOutline');
    const textShadow = document.getElementById('textShadow');

    if (fontFamily) fontFamily.addEventListener('change', (e) => { memeState.fontFamily = e.target.value; drawMeme(); });
    if (fontSize) fontSize.addEventListener('input', (e) => { memeState.fontSize = parseInt(e.target.value); drawMeme(); });
    if (textColor) textColor.addEventListener('input', (e) => { memeState.textColor = e.target.value; drawMeme(); });
    if (textOutline) textOutline.addEventListener('change', (e) => { memeState.outline = e.target.checked; drawMeme(); });
    if (textShadow) textShadow.addEventListener('change', (e) => { memeState.shadow = e.target.checked; drawMeme(); });

    // Draw meme function
    function drawMeme() {
        if (!currentImage) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(currentImage, 0, 0, canvas.width, canvas.height);

        // Text settings
        ctx.font = `bold ${memeState.fontSize}px ${memeState.fontFamily}`;
        ctx.fillStyle = memeState.textColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';

        // Draw top text
        if (memeState.topText) {
            drawText(memeState.topText, canvas.width / 2, 20);
        }

        // Draw bottom text
        if (memeState.bottomText) {
            ctx.textBaseline = 'bottom';
            drawText(memeState.bottomText, canvas.width / 2, canvas.height - 20);
        }
    }

    function drawText(text, x, y) {
        // Word wrap
        const maxWidth = canvas.width - 40;
        const words = text.split(' ');
        const lines = [];
        let currentLine = '';

        words.forEach(word => {
            const testLine = currentLine + word + ' ';
            if (ctx.measureText(testLine).width > maxWidth && currentLine !== '') {
                lines.push(currentLine.trim());
                currentLine = word + ' ';
            } else {
                currentLine = testLine;
            }
        });
        lines.push(currentLine.trim());

        // Draw each line
        lines.forEach((line, index) => {
            const lineY = ctx.textBaseline === 'top' 
                ? y + (index * memeState.fontSize * 1.2)
                : y - ((lines.length - 1 - index) * memeState.fontSize * 1.2);

            if (memeState.shadow) {
                ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
                ctx.shadowBlur = 5;
                ctx.shadowOffsetX = 3;
                ctx.shadowOffsetY = 3;
            }

            if (memeState.outline) {
                ctx.strokeStyle = '#000000';
                ctx.lineWidth = memeState.fontSize / 10;
                ctx.strokeText(line, x, lineY);
            }

            ctx.shadowColor = 'transparent';
            ctx.fillText(line, x, lineY);
        });
    }

    // AI Caption Generator
    const generateCaptionBtn = document.getElementById('generateCaption');
    const memeCategory = document.getElementById('memeCategory');
    const captionModal = document.getElementById('captionModal');
    const captionSuggestions = document.getElementById('captionSuggestions');

    const aiCaptions = {
        college: [
            { top: "Me: I'll start studying early this semester", bottom: "Also me on week 10: First time?" },
            { top: "Professor: The exam covers chapters 1-15", bottom: "Me who only read chapter 1:" },
            { top: "When you finally submit the assignment", bottom: "And realize the deadline was yesterday" },
            { top: "LinkedIn: Got my dream job!", bottom: "Reality: Still applying on Naukri" }
        ],
        exams: [
            { top: "Night before exam:", bottom: "Let me just watch one more YouTube video" },
            { top: "When the topper says they didn't study", bottom: "And you see them solving paper in 30 mins" },
            { top: "Me: I'll revise everything tonight", bottom: "3 AM: *Learns topic 1 introduction*" },
            { top: "Opens answer sheet after exam", bottom: "Closes it immediately to preserve hope" }
        ],
        coding: [
            { top: "Code works on first try", bottom: "Something is definitely wrong" },
            { top: "Stack Overflow is down", bottom: "Guess I'll just fail then" },
            { top: "Me: It's just a small bug", bottom: "6 hours later: *questioning life choices*" },
            { top: "git push --force", bottom: "The repository: 💀" }
        ],
        assignments: [
            { top: "Assignment due: Monday 11:59 PM", bottom: "Me at 11:45 PM: Let's begin" },
            { top: "Ctrl+C Ctrl+V", bottom: "The backbone of my academic career" },
            { top: "Me: I'll do it over the weekend", bottom: "Sunday 11 PM: Weekend's not over yet" },
            { top: "Word count: 2000", bottom: "Me at 1999: *adds unnecessary adjectives*" }
        ],
        hostel: [
            { top: "Hostel wifi:", bottom: "0.5 Mbps take it or leave it" },
            { top: "Room at 3 AM:", bottom: "Maggi session begins" },
            { top: "Mess food today:", bottom: "Stomach tomorrow: 💀" },
            { top: "Warden: Lights out at 10", bottom: "Every room at 10:01: 🎉" }
        ],
        professors: [
            { top: "Professor: Any questions?", bottom: "Me with 100 doubts: *silence*" },
            { top: "Professor: This won't come in exam", bottom: "Exam paper: First question" },
            { top: "Attendance: 74%", bottom: "Professor: That's not 75" },
            { top: "Email: Dear respected sir,", bottom: "Professor: Who dis?" }
        ]
    };

    if (generateCaptionBtn) {
        generateCaptionBtn.addEventListener('click', () => {
            const category = memeCategory.value;
            if (!category) {
                showToast('Please select a meme category first', 'error');
                return;
            }

            const suggestions = aiCaptions[category] || aiCaptions.college;
            captionSuggestions.innerHTML = suggestions.map((caption, index) => `
                <div class="caption-suggestion" data-index="${index}">
                    <div class="top-text">${caption.top}</div>
                    <div class="bottom-text">${caption.bottom}</div>
                </div>
            `).join('');

            // Add click handlers to suggestions
            captionSuggestions.querySelectorAll('.caption-suggestion').forEach((el, index) => {
                el.addEventListener('click', () => {
                    const caption = suggestions[index];
                    topTextInput.value = caption.top;
                    bottomTextInput.value = caption.bottom;
                    memeState.topText = caption.top.toUpperCase();
                    memeState.bottomText = caption.bottom.toUpperCase();
                    drawMeme();
                    captionModal.classList.remove('active');
                });
            });

            captionModal.classList.add('active');
        });
    }

    // Download meme
    const downloadBtn = document.getElementById('downloadMeme');
    if (downloadBtn) {
        downloadBtn.addEventListener('click', () => {
            const link = document.createElement('a');
            link.download = 'my-meme.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
            showToast('Meme downloaded successfully!', 'success');
        });
    }

    // Reset button
    const resetBtn = document.getElementById('resetBtn');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            topTextInput.value = '';
            bottomTextInput.value = '';
            memeState.topText = '';
            memeState.bottomText = '';
            loadTemplate('drake');
            document.querySelectorAll('.template-thumb').forEach(t => t.classList.remove('active'));
            document.querySelector('.template-thumb[data-template="drake"]').classList.add('active');
        });
    }
}

// =============================================
// POSTER CREATOR
// =============================================

function initPosterCreator() {
    const posterContainer = document.getElementById('posterContainer');
    if (!posterContainer) return;

    let selectedElement = null;
    let isDragging = false;
    let dragOffset = { x: 0, y: 0 };

    // Size options
    document.querySelectorAll('.size-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const width = parseInt(this.dataset.width);
            const height = parseInt(this.dataset.height);
            const scale = Math.min(600 / width, 800 / height);
            
            posterContainer.style.width = `${width * scale}px`;
            posterContainer.style.height = `${height * scale}px`;
        });
    });

    // Background tabs
    document.querySelectorAll('.bg-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            document.querySelectorAll('.bg-tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            document.querySelectorAll('.bg-panel').forEach(p => p.classList.add('hidden'));
            document.getElementById(`${this.dataset.type}Panel`).classList.remove('hidden');
        });
    });

    // Background color
    const bgColor = document.getElementById('bgColor');
    if (bgColor) {
        bgColor.addEventListener('input', (e) => {
            posterContainer.style.background = e.target.value;
        });
    }

    // Gradient presets
    document.querySelectorAll('.gradient-preset').forEach(preset => {
        const gradient = preset.dataset.gradient;
        preset.style.background = gradient;
        
        preset.addEventListener('click', () => {
            posterContainer.style.background = gradient;
        });
    });

    // Background image upload
    const bgUpload = document.getElementById('posterBgUpload');
    const bgFileInput = document.getElementById('bgFileInput');

    if (bgUpload && bgFileInput) {
        bgUpload.addEventListener('click', () => bgFileInput.click());
        bgFileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    posterContainer.style.backgroundImage = `url(${event.target.result})`;
                    posterContainer.style.backgroundSize = 'cover';
                    posterContainer.style.backgroundPosition = 'center';
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // Make elements draggable
    function makeDraggable(element) {
        element.addEventListener('mousedown', startDrag);
        element.addEventListener('touchstart', startDrag, { passive: false });
    }

    function startDrag(e) {
        if (e.target.contentEditable === 'true' && e.target === document.activeElement) return;
        
        e.preventDefault();
        selectedElement = e.currentTarget;
        isDragging = true;

        // Deselect all, select current
        document.querySelectorAll('.poster-element').forEach(el => el.classList.remove('selected'));
        selectedElement.classList.add('selected');

        // Show properties panel
        const propertiesPanel = document.getElementById('elementProperties');
        if (propertiesPanel) {
            propertiesPanel.style.display = 'block';
            updatePropertiesPanel();
        }

        const rect = selectedElement.getBoundingClientRect();
        const clientX = e.clientX || e.touches[0].clientX;
        const clientY = e.clientY || e.touches[0].clientY;

        dragOffset = {
            x: clientX - rect.left,
            y: clientY - rect.top
        };

        document.addEventListener('mousemove', drag);
        document.addEventListener('mouseup', stopDrag);
        document.addEventListener('touchmove', drag, { passive: false });
        document.addEventListener('touchend', stopDrag);
    }

    function drag(e) {
        if (!isDragging || !selectedElement) return;
        e.preventDefault();

        const containerRect = posterContainer.getBoundingClientRect();
        const clientX = e.clientX || e.touches[0].clientX;
        const clientY = e.clientY || e.touches[0].clientY;

        let x = clientX - containerRect.left - dragOffset.x;
        let y = clientY - containerRect.top - dragOffset.y;

        // Constrain within container
        x = Math.max(0, Math.min(x, containerRect.width - selectedElement.offsetWidth));
        y = Math.max(0, Math.min(y, containerRect.height - selectedElement.offsetHeight));

        selectedElement.style.left = `${x}px`;
        selectedElement.style.top = `${y}px`;
        selectedElement.style.transform = 'none';
    }

    function stopDrag() {
        isDragging = false;
        document.removeEventListener('mousemove', drag);
        document.removeEventListener('mouseup', stopDrag);
        document.removeEventListener('touchmove', drag);
        document.removeEventListener('touchend', stopDrag);
    }

    // Initialize existing elements
    document.querySelectorAll('.poster-element').forEach(makeDraggable);

    // Update properties panel
    function updatePropertiesPanel() {
        if (!selectedElement) return;

        const textInput = document.getElementById('elementText');
        const fontSelect = document.getElementById('elementFont');
        const sizeInput = document.getElementById('elementSize');
        const colorInput = document.getElementById('elementColor');

        if (textInput) textInput.value = selectedElement.textContent;
        if (sizeInput) sizeInput.value = parseInt(window.getComputedStyle(selectedElement).fontSize);
        if (colorInput) colorInput.value = rgbToHex(window.getComputedStyle(selectedElement).color);
    }

    // Properties panel handlers
    const elementText = document.getElementById('elementText');
    const elementFont = document.getElementById('elementFont');
    const elementSize = document.getElementById('elementSize');
    const elementColor = document.getElementById('elementColor');

    if (elementText) {
        elementText.addEventListener('input', (e) => {
            if (selectedElement) selectedElement.textContent = e.target.value;
        });
    }

    if (elementFont) {
        elementFont.addEventListener('change', (e) => {
            if (selectedElement) selectedElement.style.fontFamily = e.target.value;
        });
    }

    if (elementSize) {
        elementSize.addEventListener('input', (e) => {
            if (selectedElement) selectedElement.style.fontSize = `${e.target.value}px`;
        });
    }

    if (elementColor) {
        elementColor.addEventListener('input', (e) => {
            if (selectedElement) selectedElement.style.color = e.target.value;
        });
    }

    // Alignment buttons
    document.querySelectorAll('.align-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.align-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            if (selectedElement) {
                selectedElement.style.textAlign = this.dataset.align;
            }
        });
    });

    // Add new elements
    const addTitle = document.getElementById('addTitle');
    const addSubtitle = document.getElementById('addSubtitle');
    const addBody = document.getElementById('addBody');

    if (addTitle) {
        addTitle.addEventListener('click', () => {
            addElement('TITLE TEXT', 'title-element', { fontSize: '48px', fontWeight: '800' });
        });
    }

    if (addSubtitle) {
        addSubtitle.addEventListener('click', () => {
            addElement('Subtitle text', 'subtitle-element', { fontSize: '24px' });
        });
    }

    if (addBody) {
        addBody.addEventListener('click', () => {
            addElement('Body text goes here', 'body-element', { fontSize: '18px' });
        });
    }

    function addElement(text, className, styles = {}) {
        const element = document.createElement('div');
        element.className = `poster-element ${className}`;
        element.contentEditable = 'true';
        element.textContent = text;
        element.style.top = '50%';
        element.style.left = '50%';
        element.style.transform = 'translate(-50%, -50%)';
        element.style.color = '#ffffff';

        Object.assign(element.style, styles);

        posterContainer.appendChild(element);
        makeDraggable(element);
    }

    // Add shape
    const addShape = document.getElementById('addShape');
    const shapeModal = document.getElementById('shapeModal');

    if (addShape) {
        addShape.addEventListener('click', () => {
            shapeModal.classList.add('active');
        });
    }

    document.querySelectorAll('.shape-option').forEach(option => {
        option.addEventListener('click', function() {
            const shape = this.dataset.shape;
            addShapeElement(shape);
            shapeModal.classList.remove('active');
        });
    });

    function addShapeElement(shapeType) {
        const element = document.createElement('div');
        element.className = 'poster-element shape-element';
        element.style.top = '50%';
        element.style.left = '50%';
        element.style.transform = 'translate(-50%, -50%)';
        element.style.width = '100px';
        element.style.height = '100px';
        element.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';

        switch (shapeType) {
            case 'circle':
                element.style.borderRadius = '50%';
                break;
            case 'triangle':
                element.style.clipPath = 'polygon(50% 0%, 0% 100%, 100% 100%)';
                break;
            case 'star':
                element.style.background = 'transparent';
                element.style.fontSize = '80px';
                element.textContent = '★';
                element.style.color = '#f6ad55';
                break;
            case 'line':
                element.style.height = '4px';
                break;
            case 'arrow':
                element.style.background = 'transparent';
                element.style.fontSize = '60px';
                element.textContent = '→';
                element.style.color = '#ffffff';
                break;
        }

        posterContainer.appendChild(element);
        makeDraggable(element);
    }

    // Add icon
    const addIcon = document.getElementById('addIcon');
    const iconModal = document.getElementById('iconModal');

    if (addIcon) {
        addIcon.addEventListener('click', () => {
            iconModal.classList.add('active');
        });
    }

    document.querySelectorAll('.icon-option').forEach(option => {
        option.addEventListener('click', function() {
            const iconHtml = this.innerHTML;
            addIconElement(iconHtml);
            iconModal.classList.remove('active');
        });
    });

    function addIconElement(iconHtml) {
        const element = document.createElement('div');
        element.className = 'poster-element icon-element';
        element.innerHTML = iconHtml;
        element.style.top = '50%';
        element.style.left = '50%';
        element.style.transform = 'translate(-50%, -50%)';
        element.style.fontSize = '48px';
        element.style.color = '#ffffff';

        posterContainer.appendChild(element);
        makeDraggable(element);
    }

    // Delete selected element
    const deleteBtn = document.getElementById('deletePoster');
    if (deleteBtn) {
        deleteBtn.addEventListener('click', () => {
            if (selectedElement) {
                selectedElement.remove();
                selectedElement = null;
                document.getElementById('elementProperties').style.display = 'none';
            }
        });
    }

    // AI Content Generator
    const generateContentBtn = document.getElementById('generateContent');
    if (generateContentBtn) {
        generateContentBtn.addEventListener('click', () => {
            const eventName = document.getElementById('eventName').value;
            const eventDetails = document.getElementById('eventDetails').value;
            const eventType = document.getElementById('eventType').value;

            if (!eventName) {
                showToast('Please enter an event name', 'error');
                return;
            }

            // Generate AI content based on input
            const title = document.querySelector('.title-element');
            const subtitle = document.querySelector('.subtitle-element');
            const body = document.querySelector('.body-element');

            if (title) title.textContent = eventName.toUpperCase();

            // Generate tagline based on event type
            const taglines = {
                cultural: 'Celebrate. Create. Connect.',
                tech: 'Innovate. Build. Disrupt.',
                sports: 'Play Hard. Win Harder.',
                seminar: 'Learn. Grow. Succeed.',
                club: 'Join the Movement.',
                party: 'The Party of the Year!',
                awareness: 'Be the Change.'
            };

            if (subtitle) subtitle.textContent = taglines[eventType] || 'Join us for an amazing experience!';

            // Generate body text
            const bodyContent = eventDetails || 'Date: Coming Soon\nTime: TBA\nVenue: Check back for updates';
            if (body) body.innerHTML = bodyContent.replace(/\n/g, '<br>');

            showToast('Content generated! Feel free to edit.', 'success');
        });
    }

    // Download poster
    const downloadPosterBtn = document.getElementById('downloadPoster');
    if (downloadPosterBtn) {
        downloadPosterBtn.addEventListener('click', () => {
            // Remove selection styling temporarily
            document.querySelectorAll('.poster-element').forEach(el => el.classList.remove('selected'));

            html2canvas(posterContainer, {
                backgroundColor: null,
                scale: 2
            }).then(canvas => {
                const link = document.createElement('a');
                link.download = 'my-poster.png';
                link.href = canvas.toDataURL('image/png');
                link.click();
                showToast('Poster downloaded successfully!', 'success');
            });
        });
    }

    // Zoom controls
    let currentZoom = 1;
    const zoomIn = document.getElementById('zoomIn');
    const zoomOut = document.getElementById('zoomOut');
    const zoomLevel = document.getElementById('zoomLevel');

    if (zoomIn) {
        zoomIn.addEventListener('click', () => {
            if (currentZoom < 1.5) {
                currentZoom += 0.1;
                posterContainer.style.transform = `scale(${currentZoom})`;
                zoomLevel.textContent = `${Math.round(currentZoom * 100)}%`;
            }
        });
    }

    if (zoomOut) {
        zoomOut.addEventListener('click', () => {
            if (currentZoom > 0.5) {
                currentZoom -= 0.1;
                posterContainer.style.transform = `scale(${currentZoom})`;
                zoomLevel.textContent = `${Math.round(currentZoom * 100)}%`;
            }
        });
    }
}

// =============================================
// TEMPLATE GALLERY
// =============================================

function initTemplateGallery() {
    const templatesGrid = document.getElementById('templatesGrid');
    if (!templatesGrid) return;

    const filterTabs = document.querySelectorAll('.filter-tab');
    const categoryFilter = document.getElementById('categoryFilter');
    const searchInput = document.getElementById('templateSearch');

    function filterTemplates() {
        const activeTab = document.querySelector('.filter-tab.active');
        const typeFilter = activeTab ? activeTab.dataset.filter : 'all';
        const category = categoryFilter ? categoryFilter.value : 'all';
        const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';

        document.querySelectorAll('.template-card').forEach(card => {
            const cardType = card.dataset.type;
            const cardCategory = card.dataset.category;
            const cardTitle = card.querySelector('h3').textContent.toLowerCase();

            const typeMatch = typeFilter === 'all' || cardType === typeFilter;
            const categoryMatch = category === 'all' || cardCategory === category;
            const searchMatch = searchTerm === '' || cardTitle.includes(searchTerm);

            card.style.display = typeMatch && categoryMatch && searchMatch ? 'block' : 'none';
        });
    }

    filterTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            filterTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            filterTemplates();
        });
    });

    if (categoryFilter) categoryFilter.addEventListener('change', filterTemplates);
    if (searchInput) searchInput.addEventListener('input', filterTemplates);

    // Use template buttons
    document.querySelectorAll('.use-template').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const template = this.dataset.template;
            const card = this.closest('.template-card');
            const type = card.dataset.type;

            if (type === 'meme') {
                window.location.href = `meme.html?template=${template}`;
            } else {
                window.location.href = `poster.html?template=${template}`;
            }
        });
    });
}

// =============================================
// CONTACT FORM
// =============================================

function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', function(e) {
        e.preventDefault();

        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        // Simulate form submission
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span class="loading"></span> Sending...';
        submitBtn.disabled = true;

        setTimeout(() => {
            showToast('Message sent successfully! We\'ll get back to you soon.', 'success');
            form.reset();
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }, 1500);
    });
}

// =============================================
// FAQ ACCORDION
// =============================================

function initFAQ() {
    document.querySelectorAll('.faq-question').forEach(question => {
        question.addEventListener('click', function() {
            const faqItem = this.parentElement;
            const isActive = faqItem.classList.contains('active');

            // Close all FAQ items
            document.querySelectorAll('.faq-item').forEach(item => {
                item.classList.remove('active');
            });

            // Open clicked item if it wasn't active
            if (!isActive) {
                faqItem.classList.add('active');
            }
        });
    });
}

// =============================================
// MODALS
// =============================================

function initModals() {
    // Close modal when clicking close button or outside
    document.querySelectorAll('.modal-close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            this.closest('.modal').classList.remove('active');
        });
    });

    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('active');
            }
        });
    });

    // Close modal with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal.active').forEach(modal => {
                modal.classList.remove('active');
            });
        }
    });
}

// =============================================
// STAT COUNTERS (About Page)
// =============================================

function initStatCounters() {
    const stats = document.querySelectorAll('.stat-number');
    if (stats.length === 0) return;

    const observerOptions = {
        threshold: 0.5
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const count = parseInt(target.dataset.count);
                animateCount(target, count);
                observer.unobserve(target);
            }
        });
    }, observerOptions);

    stats.forEach(stat => observer.observe(stat));

    function animateCount(element, target) {
        let current = 0;
        const increment = target / 50;
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                element.textContent = formatNumber(target);
                clearInterval(timer);
            } else {
                element.textContent = formatNumber(Math.floor(current));
            }
        }, 30);
    }

    function formatNumber(num) {
        if (num >= 1000) {
            return (num / 1000).toFixed(0) + 'K+';
        }
        return num + '+';
    }
}

// =============================================
// UTILITY FUNCTIONS
// =============================================

function showToast(message, type = 'success') {
    // Remove existing toasts
    document.querySelectorAll('.toast').forEach(t => t.remove());

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function rgbToHex(rgb) {
    if (rgb.startsWith('#')) return rgb;
    
    const result = rgb.match(/\d+/g);
    if (!result) return '#ffffff';
    
    return '#' + result.slice(0, 3).map(x => {
        const hex = parseInt(x).toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    }).join('');
}

// Check for template parameter in URL
const urlParams = new URLSearchParams(window.location.search);
const templateParam = urlParams.get('template');
if (templateParam) {
    // Handle template loading from URL
    setTimeout(() => {
        const templateThumb = document.querySelector(`.template-thumb[data-template="${templateParam}"]`);
        if (templateThumb) {
            templateThumb.click();
        }
    }, 100);
}
