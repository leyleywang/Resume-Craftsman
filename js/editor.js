(function() {
    'use strict';

    let currentTemplate = null;
    let saveTimeout = null;
    let isSaving = false;
    let undoStack = [];
    let redoStack = [];
    let selectedElement = null;
    let currentColor = '#1a365d';

    function init() {
        loadSelectedTemplate();
        initSidebarTabs();
        initToolbar();
        initDragAndDrop();
        initRealTimeSave();
        initUndoRedo();
        initPreview();
        initExportPDF();
        initAIOptimize();
        initAvatarUpload();
        initSettings();
        initSectionActions();
        initPropertyPanel();
        loadResumeData();
    }

    function loadSelectedTemplate() {
        currentTemplate = ResumeCraftsman.loadFromLocalStorage('selectedTemplate');
        if (currentTemplate) {
            applyTemplate(currentTemplate);
        }
    }

    function applyTemplate(template) {
        const resumePage = document.getElementById('resume-page');
        if (!resumePage) return;

        resumePage.dataset.template = template.name;
        
        if (template.color) {
            currentColor = template.color;
            updateThemeColor(template.color);
        }

        const templateCards = document.querySelectorAll('.small-template-card');
        templateCards.forEach(function(card) {
            card.classList.remove('active');
            if (card.dataset.templateId === String(template.id)) {
                card.classList.add('active');
            }
        });
    }

    function updateThemeColor(color) {
        const root = document.documentElement;
        root.style.setProperty('--primary-color', color);
        
        const colorOptions = document.querySelectorAll('.color-option');
        colorOptions.forEach(function(option) {
            option.classList.remove('active');
            if (option.dataset.color === color) {
                option.classList.add('active');
            }
        });

        const sectionTitles = document.querySelectorAll('.section-title');
        sectionTitles.forEach(function(title) {
            title.style.color = color;
        });

        const activeSidebarTab = document.querySelector('.sidebar-tab.active');
        if (activeSidebarTab) {
            activeSidebarTab.style.borderBottomColor = color;
        }
    }

    function initSidebarTabs() {
        const sidebarTabs = document.querySelectorAll('.sidebar-tab');
        
        sidebarTabs.forEach(function(tab) {
            tab.addEventListener('click', function() {
                const tabId = this.dataset.tab;
                
                sidebarTabs.forEach(function(t) { 
                    t.classList.remove('active');
                    t.style.borderBottomColor = 'transparent';
                });
                this.classList.add('active');
                this.style.borderBottomColor = currentColor;

                const tabContents = document.querySelectorAll('.tab-content');
                tabContents.forEach(function(content) {
                    content.classList.remove('active');
                });
                
                const targetContent = document.getElementById('tab-' + tabId);
                if (targetContent) {
                    targetContent.classList.add('active');
                }
            });
        });

        const templateCards = document.querySelectorAll('.small-template-card');
        templateCards.forEach(function(card) {
            card.addEventListener('click', function() {
                templateCards.forEach(function(c) { c.classList.remove('active'); });
                this.classList.add('active');
                
                const templateId = this.dataset.templateId;
                const templates = [
                    { id: 1, name: '现代简约', color: '#1a365d', layout: 'sidebar' },
                    { id: 2, name: '专业商务', color: '#2a4365', layout: 'header' },
                    { id: 3, name: '创意设计', color: '#2c5282', layout: 'twocolumn' },
                    { id: 4, name: '技术精英', color: '#1a365d', layout: 'technical' }
                ];
                
                const template = templates.find(function(t) { 
                    return t.id === parseInt(templateId); 
                });
                if (template) {
                    applyTemplate(template);
                    ResumeCraftsman.saveToLocalStorage('selectedTemplate', template);
                    ResumeCraftsman.showToast('已切换到"' + template.name + '"模板', 'success');
                    autoSave();
                }
            });
        });

        const toggleRightBtn = document.getElementById('toggle-right-btn');
        const sidebarRight = document.getElementById('sidebar-right');
        
        if (toggleRightBtn && sidebarRight) {
            toggleRightBtn.addEventListener('click', function() {
                sidebarRight.classList.toggle('collapsed');
                const icon = this.querySelector('i');
                if (sidebarRight.classList.contains('collapsed')) {
                    icon.className = 'fas fa-chevron-left';
                } else {
                    icon.className = 'fas fa-chevron-right';
                }
            });
        }
    }

    function initToolbar() {
        const fontBold = document.getElementById('font-bold');
        const fontItalic = document.getElementById('font-italic');
        const fontUnderline = document.getElementById('font-underline');
        const alignLeft = document.getElementById('align-left');
        const alignCenter = document.getElementById('align-center');
        const alignRight = document.getElementById('align-right');
        const bulletList = document.getElementById('bullet-list');
        const numberList = document.getElementById('number-list');
        const fontFamily = document.getElementById('font-family');
        const fontSize = document.getElementById('font-size');
        const headingStyle = document.getElementById('heading-style');

        if (fontBold) {
            fontBold.addEventListener('click', function() {
                applyFormatToSelection('bold');
                this.classList.toggle('active');
            });
        }

        if (fontItalic) {
            fontItalic.addEventListener('click', function() {
                applyFormatToSelection('italic');
                this.classList.toggle('active');
            });
        }

        if (fontUnderline) {
            fontUnderline.addEventListener('click', function() {
                applyFormatToSelection('underline');
                this.classList.toggle('active');
            });
        }

        if (alignLeft) {
            alignLeft.addEventListener('click', function() {
                setAlignment('left');
                updateAlignmentButtons('left');
            });
        }

        if (alignCenter) {
            alignCenter.addEventListener('click', function() {
                setAlignment('center');
                updateAlignmentButtons('center');
            });
        }

        if (alignRight) {
            alignRight.addEventListener('click', function() {
                setAlignment('right');
                updateAlignmentButtons('right');
            });
        }

        if (bulletList) {
            bulletList.addEventListener('click', function() {
                applyFormatToSelection('insertUnorderedList');
                this.classList.toggle('active');
            });
        }

        if (numberList) {
            numberList.addEventListener('click', function() {
                applyFormatToSelection('insertOrderedList');
                this.classList.toggle('active');
            });
        }

        if (fontFamily) {
            fontFamily.addEventListener('change', function() {
                applyFontFamily(this.value);
            });
        }

        if (fontSize) {
            fontSize.addEventListener('change', function() {
                applyFontSize(this.value + 'px');
            });
        }

        if (headingStyle) {
            headingStyle.addEventListener('change', function() {
                applyHeadingStyle(this.value);
            });
        }

        const infoInputs = document.querySelectorAll('.info-input, .info-select');
        infoInputs.forEach(function(input) {
            input.addEventListener('input', ResumeCraftsman.debounce(function() {
                autoSave();
            }, 500));
            
            input.addEventListener('focus', function() {
                selectedElement = this;
            });
        });
    }

    function applyFormatToSelection(command) {
        try {
            document.execCommand(command, false, null);
            autoSave();
        } catch (e) {
            console.log('Format command not supported:', command);
        }
    }

    function setAlignment(alignment) {
        const command = 'justify' + alignment.charAt(0).toUpperCase() + alignment.slice(1);
        try {
            document.execCommand(command, false, null);
            autoSave();
        } catch (e) {
            console.log('Alignment command not supported');
        }
    }

    function updateAlignmentButtons(activeAlignment) {
        const buttons = [
            { id: 'align-left', align: 'left' },
            { id: 'align-center', align: 'center' },
            { id: 'align-right', align: 'right' }
        ];

        buttons.forEach(function(btn) {
            const element = document.getElementById(btn.id);
            if (element) {
                element.classList.toggle('active', btn.align === activeAlignment);
            }
        });
    }

    function applyFontFamily(font) {
        try {
            document.execCommand('fontName', false, font);
            autoSave();
        } catch (e) {
            console.log('Font family command not supported');
        }
    }

    function applyFontSize(size) {
        try {
            document.execCommand('fontSize', false, '7');
            const fontElements = document.querySelectorAll('font[size="7"]');
            fontElements.forEach(function(el) {
                el.removeAttribute('size');
                el.style.fontSize = size;
            });
            autoSave();
        } catch (e) {
            console.log('Font size command not supported');
        }
    }

    function applyHeadingStyle(tag) {
        try {
            document.execCommand('formatBlock', false, tag);
            autoSave();
        } catch (e) {
            console.log('Heading style command not supported');
        }
    }

    function initDragAndDrop() {
        const sectionItems = document.querySelectorAll('.section-item[draggable="true"]');
        const resumeSections = document.querySelectorAll('.resume-section');
        const draggableItems = document.querySelectorAll('.education-item[draggable="true"], .experience-item[draggable="true"], .project-item[draggable="true"]');

        sectionItems.forEach(function(item) {
            item.addEventListener('dragstart', handleDragStart);
            item.addEventListener('dragend', handleDragEnd);
            item.addEventListener('dragover', handleDragOver);
            item.addEventListener('drop', handleSectionDrop);
        });

        draggableItems.forEach(function(item) {
            item.addEventListener('dragstart', handleDragStart);
            item.addEventListener('dragend', handleDragEnd);
            item.addEventListener('dragover', handleDragOver);
            item.addEventListener('drop', handleItemDrop);
        });
    }

    function handleDragStart(e) {
        e.dataTransfer.setData('text/plain', this.dataset.section || 'item');
        this.classList.add('dragging');
    }

    function handleDragEnd(e) {
        this.classList.remove('dragging');
        document.querySelectorAll('.drag-over').forEach(function(el) {
            el.classList.remove('drag-over');
        });
    }

    function handleDragOver(e) {
        e.preventDefault();
        this.classList.add('drag-over');
    }

    function handleSectionDrop(e) {
        e.preventDefault();
        this.classList.remove('drag-over');
        
        const draggedSection = document.querySelector('.section-item.dragging');
        if (draggedSection && draggedSection !== this) {
            const sectionList = this.parentElement;
            const allSections = Array.from(sectionList.children);
            
            const draggedIndex = allSections.indexOf(draggedSection);
            const targetIndex = allSections.indexOf(this);
            
            if (draggedIndex < targetIndex) {
                sectionList.insertBefore(draggedSection, this.nextElementSibling);
            } else {
                sectionList.insertBefore(draggedSection, this);
            }

            swapResumeSections(draggedSection.dataset.section, this.dataset.section);
            autoSave();
            saveState();
        }
    }

    function handleItemDrop(e) {
        e.preventDefault();
        this.classList.remove('drag-over');
        
        const draggedItem = document.querySelector('.education-item.dragging, .experience-item.dragging, .project-item.dragging');
        if (draggedItem && draggedItem !== this) {
            const parent = this.parentElement;
            const allItems = Array.from(parent.children);
            
            const draggedIndex = allItems.indexOf(draggedItem);
            const targetIndex = allItems.indexOf(this);
            
            if (draggedIndex < targetIndex) {
                parent.insertBefore(draggedItem, this.nextElementSibling);
            } else {
                parent.insertBefore(draggedItem, this);
            }

            autoSave();
            saveState();
        }
    }

    function swapResumeSections(section1Id, section2Id) {
        const resumePage = document.getElementById('resume-page');
        const section1 = resumePage.querySelector('[data-section-id="' + section1Id + '"]');
        const section2 = resumePage.querySelector('[data-section-id="' + section2Id + '"]');
        
        if (section1 && section2) {
            const parent = section1.parentElement;
            const allSections = Array.from(parent.children);
            
            const index1 = allSections.indexOf(section1);
            const index2 = allSections.indexOf(section2);
            
            if (index1 < index2) {
                parent.insertBefore(section1, section2.nextElementSibling);
                parent.insertBefore(section2, allSections[index1]);
            } else {
                parent.insertBefore(section2, section1.nextElementSibling);
                parent.insertBefore(section1, allSections[index2]);
            }
        }
    }

    function initRealTimeSave() {
        const documentTitle = document.getElementById('document-title');
        const saveStatus = document.getElementById('save-status');

        if (documentTitle) {
            documentTitle.addEventListener('input', ResumeCraftsman.debounce(function() {
                autoSave();
            }, 500));
        }

        const editorCanvas = document.getElementById('editor-canvas');
        if (editorCanvas) {
            editorCanvas.addEventListener('input', ResumeCraftsman.debounce(function() {
                autoSave();
            }, 1000));

            editorCanvas.addEventListener('change', ResumeCraftsman.debounce(function() {
                autoSave();
            }, 500));
        }
    }

    function autoSave() {
        const saveStatus = document.getElementById('save-status');
        
        if (saveTimeout) {
            clearTimeout(saveTimeout);
        }

        if (saveStatus) {
            saveStatus.innerHTML = '<i class="fas fa-sync fa-spin"></i><span>保存中...</span>';
        }

        saveTimeout = setTimeout(function() {
            const resumeData = collectResumeData();
            ResumeCraftsman.saveToLocalStorage('resumeData', resumeData);
            
            if (saveStatus) {
                saveStatus.innerHTML = '<i class="fas fa-check-circle"></i><span>已保存</span>';
            }
        }, 300);
    }

    function collectResumeData() {
        const data = {
            title: document.getElementById('document-title')?.value || '我的简历',
            template: currentTemplate,
            sections: {}
        };

        const sections = document.querySelectorAll('.resume-section');
        sections.forEach(function(section) {
            const sectionId = section.dataset.sectionId;
            data.sections[sectionId] = section.innerHTML;
        });

        const paperSize = document.getElementById('paper-size')?.value || 'A4';
        const chineseFont = document.getElementById('chinese-font')?.value || 'Microsoft YaHei';
        const pageMargin = document.getElementById('page-margin')?.value || 'normal';
        const color = currentColor;

        data.settings = {
            paperSize: paperSize,
            chineseFont: chineseFont,
            pageMargin: pageMargin,
            color: color
        };

        return data;
    }

    function loadResumeData() {
        const savedData = ResumeCraftsman.loadFromLocalStorage('resumeData');
        if (!savedData) return;

        if (savedData.title && document.getElementById('document-title')) {
            document.getElementById('document-title').value = savedData.title;
        }

        if (savedData.settings) {
            if (savedData.settings.color) {
                currentColor = savedData.settings.color;
                updateThemeColor(savedData.settings.color);
            }

            if (savedData.settings.paperSize && document.getElementById('paper-size')) {
                document.getElementById('paper-size').value = savedData.settings.paperSize;
            }

            if (savedData.settings.chineseFont && document.getElementById('chinese-font')) {
                document.getElementById('chinese-font').value = savedData.settings.chineseFont;
            }

            if (savedData.settings.pageMargin && document.getElementById('page-margin')) {
                document.getElementById('page-margin').value = savedData.settings.pageMargin;
            }
        }
    }

    function initUndoRedo() {
        const undoBtn = document.getElementById('undo-btn');
        const redoBtn = document.getElementById('redo-btn');

        if (undoBtn) {
            undoBtn.addEventListener('click', function() {
                undo();
            });
        }

        if (redoBtn) {
            redoBtn.addEventListener('click', function() {
                redo();
            });
        }

        document.addEventListener('keydown', function(e) {
            if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
                if (e.shiftKey) {
                    redo();
                } else {
                    undo();
                }
                e.preventDefault();
            }
        });

        saveState();
    }

    function saveState() {
        const state = collectResumeData();
        undoStack.push(JSON.stringify(state));
        
        if (undoStack.length > 50) {
            undoStack.shift();
        }
        
        redoStack = [];
    }

    function undo() {
        if (undoStack.length <= 1) return;
        
        const currentState = undoStack.pop();
        redoStack.push(currentState);
        
        const previousState = JSON.parse(undoStack[undoStack.length - 1]);
        applyState(previousState);
        
        ResumeCraftsman.showToast('已撤销', 'info');
    }

    function redo() {
        if (redoStack.length === 0) return;
        
        const nextState = JSON.parse(redoStack.pop());
        undoStack.push(JSON.stringify(nextState));
        applyState(nextState);
        
        ResumeCraftsman.showToast('已重做', 'info');
    }

    function applyState(state) {
        if (state.title && document.getElementById('document-title')) {
            document.getElementById('document-title').value = state.title;
        }

        if (state.settings) {
            if (state.settings.color) {
                updateThemeColor(state.settings.color);
            }
        }

        autoSave();
    }

    function initPreview() {
        const previewBtn = document.getElementById('preview-btn');
        const printPreviewBtn = document.getElementById('print-preview-btn');
        const closePreviewModal = document.getElementById('close-preview-modal');
        const closePreviewModalBtn = document.getElementById('close-preview-modal-btn');
        const previewModal = document.getElementById('preview-modal');
        const previewContainer = document.getElementById('preview-container');

        if (previewBtn) {
            previewBtn.addEventListener('click', function() {
                if (previewModal && previewContainer) {
                    const resumePage = document.getElementById('resume-page');
                    if (resumePage) {
                        previewContainer.innerHTML = resumePage.cloneNode(true);
                        ResumeCraftsman.openModal(previewModal);
                    }
                }
            });
        }

        if (printPreviewBtn) {
            printPreviewBtn.addEventListener('click', function() {
                window.print();
            });
        }

        if (closePreviewModal) {
            closePreviewModal.addEventListener('click', function() {
                if (previewModal) {
                    ResumeCraftsman.closeModal(previewModal);
                }
            });
        }

        if (closePreviewModalBtn) {
            closePreviewModalBtn.addEventListener('click', function() {
                if (previewModal) {
                    ResumeCraftsman.closeModal(previewModal);
                }
            });
        }
    }

    function initExportPDF() {
        const exportPdfBtn = document.getElementById('export-pdf-btn');

        if (exportPdfBtn) {
            exportPdfBtn.addEventListener('click', function() {
                exportToPDF();
            });
        }
    }

    function exportToPDF() {
        const resumePage = document.getElementById('resume-page');
        if (!resumePage) {
            ResumeCraftsman.showToast('找不到简历内容', 'error');
            return;
        }

        ResumeCraftsman.showToast('正在生成PDF...', 'info');

        if (typeof html2pdf !== 'undefined') {
            const opt = {
                margin: [10, 10, 10, 10],
                filename: document.getElementById('document-title')?.value || '我的简历' + '.pdf',
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { 
                    scale: 2,
                    useCORS: true,
                    letterRendering: true
                },
                jsPDF: { 
                    unit: 'mm', 
                    format: 'a4', 
                    orientation: 'portrait'
                }
            };

            html2pdf().set(opt).from(resumePage).save().then(function() {
                ResumeCraftsman.showToast('PDF导出成功！', 'success');
            }).catch(function(err) {
                console.error('PDF export error:', err);
                fallbackExport(resumePage);
            });
        } else {
            fallbackExport(resumePage);
        }
    }

    function fallbackExport(resumePage) {
        ResumeCraftsman.showToast('即将打开打印页面，请选择"保存为PDF"', 'info');
        setTimeout(function() {
            window.print();
        }, 1000);
    }

    function initAIOptimize() {
        const optimizeBtn = document.getElementById('optimize-btn');
        const startOptimizeBtn = document.getElementById('start-optimize-btn');
        const closeAIModal = document.getElementById('close-ai-modal');
        const closeAIModalBtn = document.getElementById('close-ai-modal-btn');
        const aiModal = document.getElementById('ai-optimize-modal');

        if (optimizeBtn && aiModal) {
            optimizeBtn.addEventListener('click', function() {
                ResumeCraftsman.openModal(aiModal);
            });
        }

        if (closeAIModal) {
            closeAIModal.addEventListener('click', function() {
                if (aiModal) {
                    ResumeCraftsman.closeModal(aiModal);
                }
            });
        }

        if (closeAIModalBtn) {
            closeAIModalBtn.addEventListener('click', function() {
                if (aiModal) {
                    ResumeCraftsman.closeModal(aiModal);
                }
            });
        }

        if (startOptimizeBtn) {
            startOptimizeBtn.addEventListener('click', function() {
                simulateAIOptimize(aiModal);
            });
        }
    }

    function simulateAIOptimize(modal) {
        const styleOptions = document.querySelectorAll('.style-option input');
        let selectedStyle = 'professional';
        styleOptions.forEach(function(opt) {
            if (opt.checked) {
                selectedStyle = opt.value;
            }
        });

        const targetJobInput = modal.querySelector('.target-job-input');
        const targetJob = targetJobInput?.value || '';

        ResumeCraftsman.showToast('AI正在优化您的简历...', 'info');
        
        if (modal) {
            ResumeCraftsman.closeModal(modal);
        }

        setTimeout(function() {
            applyAIOptimization(selectedStyle, targetJob);
            ResumeCraftsman.showToast('简历优化完成！', 'success');
        }, 2000);
    }

    function applyAIOptimization(style, targetJob) {
        const selfEvaluation = document.querySelector('.self-evaluation-text');
        if (selfEvaluation) {
            let optimizedText = '';
            switch(style) {
                case 'professional':
                    optimizedText = '5年前端开发经验，精通JavaScript/TypeScript，熟练掌握React、Vue等主流框架。具备良好的系统设计能力和架构思维，注重代码质量与用户体验。善于团队协作与沟通，能够快速学习新技术并应用于实际项目。在前端性能优化、工程化方面有深入理解与实践经验。';
                    break;
                case 'creative':
                    optimizedText = '热爱前端开发，善于将创意转化为优雅的代码。5年实践经验，精通现代前端技术栈。追求极致的用户体验与代码美学。擅长将复杂的业务需求转化为简洁、高效、美观的前端解决方案。持续学习新技术，保持对行业趋势的敏锐洞察。';
                    break;
                case 'technical':
                    optimizedText = '资深前端工程师，5年开发经验。技术栈：JavaScript/TypeScript, React, Vue.js, Node.js。擅长前端架构设计、性能优化、工程化建设。有大规模Web应用开发经验，熟悉微前端、Serverless等前沿技术。';
                    break;
                default:
                    optimizedText = selfEvaluation.textContent;
            }
            selfEvaluation.textContent = optimizedText;
        }

        autoSave();
        saveState();
    }

    function initAvatarUpload() {
        const avatarPlaceholder = document.getElementById('avatar-placeholder');
        const avatarUpload = document.getElementById('avatar-upload');

        if (avatarPlaceholder && avatarUpload) {
            avatarPlaceholder.addEventListener('click', function() {
                avatarUpload.click();
            });

            avatarUpload.addEventListener('change', function(e) {
                const file = e.target.files[0];
                if (file && file.type.startsWith('image/')) {
                    const reader = new FileReader();
                    reader.onload = function(event) {
                        const img = document.createElement('img');
                        img.src = event.target.result;
                        img.style.width = '100%';
                        img.style.height = '100%';
                        img.style.objectFit = 'cover';
                        img.style.borderRadius = '50%';
                        
                        avatarPlaceholder.innerHTML = '';
                        avatarPlaceholder.appendChild(img);
                        avatarPlaceholder.style.padding = '0';
                        
                        autoSave();
                    };
                    reader.readAsDataURL(file);
                }
            });
        }
    }

    function initSettings() {
        const colorOptions = document.querySelectorAll('.color-option');
        const paperSize = document.getElementById('paper-size');
        const pageMargin = document.getElementById('page-margin');
        const chineseFont = document.getElementById('chinese-font');
        const englishFont = document.getElementById('english-font');

        colorOptions.forEach(function(option) {
            option.addEventListener('click', function() {
                colorOptions.forEach(function(o) { o.classList.remove('active'); });
                this.classList.add('active');
                
                const color = this.dataset.color;
                if (color) {
                    currentColor = color;
                    updateThemeColor(color);
                    autoSave();
                    saveState();
                }
            });
        });

        if (paperSize) {
            paperSize.addEventListener('change', function() {
                autoSave();
            });
        }

        if (pageMargin) {
            pageMargin.addEventListener('change', function() {
                autoSave();
            });
        }

        if (chineseFont) {
            chineseFont.addEventListener('change', function() {
                const resumePage = document.getElementById('resume-page');
                if (resumePage) {
                    resumePage.style.fontFamily = this.value;
                }
                autoSave();
            });
        }

        if (englishFont) {
            englishFont.addEventListener('change', function() {
                autoSave();
            });
        }
    }

    function initSectionActions() {
        document.addEventListener('click', function(e) {
            const btn = e.target.closest('.btn-section-action, .btn-item-action, .btn-edit-action');
            
            if (!btn) return;

            const title = btn.getAttribute('title') || btn.textContent.trim();
            const sectionItem = btn.closest('.section-item');
            const resumeSection = btn.closest('.resume-section');
            const item = btn.closest('.education-item, .experience-item, .project-item');

            if (sectionItem) {
                const sectionName = sectionItem.querySelector('.section-name')?.textContent;
                
                if (title.includes('上移')) {
                    moveSection(sectionItem, 'up');
                } else if (title.includes('下移')) {
                    moveSection(sectionItem, 'down');
                } else if (title.includes('隐藏')) {
                    toggleSectionVisibility(sectionItem);
                }
            }

            if (item) {
                if (title.includes('编辑')) {
                    editItem(item);
                } else if (title.includes('删除')) {
                    deleteItem(item);
                }
            }

            if (resumeSection && !item && !sectionItem) {
                if (title.includes('添加')) {
                    addNewItem(resumeSection);
                } else if (title.includes('编辑')) {
                    editSection(resumeSection);
                } else if (title.includes('删除')) {
                    deleteSection(resumeSection);
                }
            }
        });

        const addSectionBtn = document.getElementById('add-section-btn');
        if (addSectionBtn) {
            addSectionBtn.addEventListener('click', function() {
                showAddSectionModal();
            });
        }
    }

    function moveSection(sectionItem, direction) {
        const parent = sectionItem.parentElement;
        const siblings = Array.from(parent.children);
        const currentIndex = siblings.indexOf(sectionItem);
        
        let newIndex;
        if (direction === 'up' && currentIndex > 0) {
            newIndex = currentIndex - 1;
        } else if (direction === 'down' && currentIndex < siblings.length - 1) {
            newIndex = currentIndex + 1;
        } else {
            return;
        }

        const targetSection = siblings[newIndex];
        
        if (direction === 'up') {
            parent.insertBefore(sectionItem, targetSection);
        } else {
            parent.insertBefore(sectionItem, targetSection.nextElementSibling);
        }

        const sectionId = sectionItem.dataset.section;
        const targetSectionId = targetSection.dataset.section;
        swapResumeSections(sectionId, targetSectionId);

        autoSave();
        saveState();
    }

    function toggleSectionVisibility(sectionItem) {
        const sectionId = sectionItem.dataset.section;
        const resumeSection = document.querySelector('[data-section-id="' + sectionId + '"]');
        
        if (resumeSection) {
            resumeSection.classList.toggle('hidden');
            sectionItem.classList.toggle('hidden-section');

            const icon = sectionItem.querySelector('.fa-eye-slash, .fa-eye');
            if (icon) {
                if (resumeSection.classList.contains('hidden')) {
                    icon.className = 'fas fa-eye';
                } else {
                    icon.className = 'fas fa-eye-slash';
                }
            }
        }

        autoSave();
        saveState();
    }

    function editItem(item) {
        ResumeCraftsman.showToast('双击内容区域可直接编辑', 'info');
    }

    function deleteItem(item) {
        if (confirm('确定要删除这一项吗？')) {
            item.remove();
            autoSave();
            saveState();
            ResumeCraftsman.showToast('已删除', 'info');
        }
    }

    function addNewItem(resumeSection) {
        const sectionId = resumeSection.dataset.sectionId;
        const sectionContent = resumeSection.querySelector('.section-content');
        
        if (!sectionContent) return;

        let newItem;
        
        switch(sectionId) {
            case 'education':
                newItem = createEducationItem();
                break;
            case 'experience':
                newItem = createExperienceItem();
                break;
            case 'projects':
                newItem = createProjectItem();
                break;
            default:
                ResumeCraftsman.showToast('此模块不支持添加新项目', 'info');
                return;
        }

        if (newItem) {
            sectionContent.appendChild(newItem);
            autoSave();
            saveState();
            ResumeCraftsman.showToast('已添加新项目', 'success');
        }
    }

    function createEducationItem() {
        const item = document.createElement('div');
        item.className = 'education-item';
        item.draggable = true;
        item.innerHTML = `
            <div class="item-header">
                <div class="item-drag-handle">
                    <i class="fas fa-grip-vertical"></i>
                </div>
                <div class="item-main-info">
                    <h4 class="item-title">学校名称</h4>
                    <p class="item-subtitle">专业名称 | 学历</p>
                </div>
                <div class="item-date">
                    <span>开始时间 ~ 结束时间</span>
                </div>
                <div class="item-actions">
                    <button class="btn-item-action" title="编辑">
                        <i class="fas fa-pen"></i>
                    </button>
                    <button class="btn-item-action" title="删除">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="item-content">
                <p>GPA: 3.5/4.0</p>
                <p>主修课程: 请输入主修课程...</p>
            </div>
        `;

        item.addEventListener('dragstart', handleDragStart);
        item.addEventListener('dragend', handleDragEnd);
        item.addEventListener('dragover', handleDragOver);
        item.addEventListener('drop', handleItemDrop);

        return item;
    }

    function createExperienceItem() {
        const item = document.createElement('div');
        item.className = 'experience-item';
        item.draggable = true;
        item.innerHTML = `
            <div class="item-header">
                <div class="item-drag-handle">
                    <i class="fas fa-grip-vertical"></i>
                </div>
                <div class="item-main-info">
                    <h4 class="item-title">公司名称</h4>
                    <p class="item-subtitle">职位名称</p>
                </div>
                <div class="item-date">
                    <span>开始时间 ~ 结束时间</span>
                </div>
                <div class="item-actions">
                    <button class="btn-item-action" title="编辑">
                        <i class="fas fa-pen"></i>
                    </button>
                    <button class="btn-item-action" title="删除">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="item-content">
                <ul class="item-bullets">
                    <li>请输入工作描述...</li>
                </ul>
            </div>
        `;

        item.addEventListener('dragstart', handleDragStart);
        item.addEventListener('dragend', handleDragEnd);
        item.addEventListener('dragover', handleDragOver);
        item.addEventListener('drop', handleItemDrop);

        return item;
    }

    function createProjectItem() {
        const item = document.createElement('div');
        item.className = 'project-item';
        item.draggable = true;
        item.innerHTML = `
            <div class="item-header">
                <div class="item-drag-handle">
                    <i class="fas fa-grip-vertical"></i>
                </div>
                <div class="item-main-info">
                    <h4 class="item-title">项目名称</h4>
                    <p class="item-subtitle">担任角色</p>
                </div>
                <div class="item-date">
                    <span>开始时间 ~ 结束时间</span>
                </div>
                <div class="item-actions">
                    <button class="btn-item-action" title="编辑">
                        <i class="fas fa-pen"></i>
                    </button>
                    <button class="btn-item-action" title="删除">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="item-content">
                <p><strong>技术栈：</strong>请输入技术栈...</p>
                <ul class="item-bullets">
                    <li>请输入项目描述...</li>
                </ul>
            </div>
        `;

        item.addEventListener('dragstart', handleDragStart);
        item.addEventListener('dragend', handleDragEnd);
        item.addEventListener('dragover', handleDragOver);
        item.addEventListener('drop', handleItemDrop);

        return item;
    }

    function editSection(resumeSection) {
        ResumeCraftsman.showToast('点击内容区域进行编辑', 'info');
    }

    function deleteSection(resumeSection) {
        const sectionId = resumeSection.dataset.sectionId;
        const sectionItem = document.querySelector('.section-item[data-section="' + sectionId + '"]');
        
        if (confirm('确定要删除这个模块吗？')) {
            resumeSection.remove();
            if (sectionItem) {
                sectionItem.remove();
            }
            autoSave();
            saveState();
            ResumeCraftsman.showToast('已删除模块', 'info');
        }
    }

    function showAddSectionModal() {
        const availableSections = [
            { id: 'certificates', name: '证书荣誉', icon: 'fa-certificate' },
            { id: 'languages', name: '语言能力', icon: 'fa-language' },
            { id: 'hobbies', name: '兴趣爱好', icon: 'fa-heart' },
            { id: 'publications', name: '论文著作', icon: 'fa-book' }
        ];

        let optionsHtml = availableSections.map(function(section) {
            return '<label class="checkbox-item"><input type="checkbox" value="' + section.id + '" data-name="' + section.name + '" data-icon="' + section.icon + '"><span>' + section.name + '</span></label>';
        }).join('');

        const modalContent = '<div style="padding: 20px;"><h3 style="margin-bottom: 20px; color: #1a365d;">选择要添加的模块</h3><div class="checkbox-group">' + optionsHtml + '</div><div style="margin-top: 30px; display: flex; justify-content: flex-end; gap: 10px;"><button class="btn btn-outline" id="cancel-add-section">取消</button><button class="btn btn-primary" id="confirm-add-section">确认添加</button></div></div>';

        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = '<div class="modal-content"><div class="modal-header"><h3>添加模块</h3><button class="modal-close" id="close-add-section"><i class="fas fa-times"></i></button></div><div class="modal-body">' + modalContent + '</div></div>';
        
        document.body.appendChild(modal);
        document.body.style.overflow = 'hidden';

        const closeBtn = modal.querySelector('#close-add-section, #cancel-add-section');
        if (closeBtn) {
            closeBtn.addEventListener('click', function() {
                modal.remove();
                document.body.style.overflow = '';
            });
        }

        const confirmBtn = modal.querySelector('#confirm-add-section');
        if (confirmBtn) {
            confirmBtn.addEventListener('click', function() {
                const checkboxes = modal.querySelectorAll('input[type="checkbox"]:checked');
                checkboxes.forEach(function(checkbox) {
                    const sectionId = checkbox.value;
                    const sectionName = checkbox.dataset.name;
                    const sectionIcon = checkbox.dataset.icon;
                    addNewSection(sectionId, sectionName, sectionIcon);
                });

                modal.remove();
                document.body.style.overflow = '';

                if (checkboxes.length > 0) {
                    ResumeCraftsman.showToast('已添加 ' + checkboxes.length + ' 个模块', 'success');
                }
            });
        }

        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                modal.remove();
                document.body.style.overflow = '';
            }
        });
    }

    function addNewSection(sectionId, sectionName, sectionIcon) {
        const sectionList = document.querySelector('.section-list');
        const resumePage = document.getElementById('resume-page');

        if (!sectionList || !resumePage) return;

        const newSectionItem = document.createElement('div');
        newSectionItem.className = 'section-item';
        newSectionItem.draggable = true;
        newSectionItem.dataset.section = sectionId;
        newSectionItem.innerHTML = `
            <div class="section-item-header">
                <i class="fas ${sectionIcon} section-icon"></i>
                <span class="section-name">${sectionName}</span>
                <div class="section-actions">
                    <button class="btn-section-action" title="上移">
                        <i class="fas fa-chevron-up"></i>
                    </button>
                    <button class="btn-section-action" title="下移">
                        <i class="fas fa-chevron-down"></i>
                    </button>
                    <button class="btn-section-action" title="隐藏">
                        <i class="fas fa-eye-slash"></i>
                    </button>
                </div>
            </div>
        `;

        const newResumeSection = document.createElement('div');
        newResumeSection.className = 'resume-section';
        newResumeSection.dataset.sectionId = sectionId;
        newResumeSection.innerHTML = `
            <div class="section-header">
                <h3 class="section-title" style="color: ${currentColor};">${sectionName}</h3>
                <div class="section-edit-actions">
                    <button class="btn-edit-action" title="添加">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
            </div>
            <div class="section-content">
                <p style="color: #666; font-style: italic;">点击"添加"按钮添加内容，或直接在此输入内容...</p>
            </div>
        `;

        sectionList.appendChild(newSectionItem);
        resumePage.appendChild(newResumeSection);

        newSectionItem.addEventListener('dragstart', handleDragStart);
        newSectionItem.addEventListener('dragend', handleDragEnd);
        newSectionItem.addEventListener('dragover', handleDragOver);
        newSectionItem.addEventListener('drop', handleSectionDrop);

        autoSave();
        saveState();
    }

    function initPropertyPanel() {
        const editorCanvas = document.getElementById('editor-canvas');
        
        if (editorCanvas) {
            editorCanvas.addEventListener('click', function(e) {
                const target = e.target;
                if (target.closest('input, textarea, select')) {
                    selectedElement = target;
                    updatePropertyPanel(target);
                }
            });

            editorCanvas.addEventListener('focus', function(e) {
                if (e.target.closest('input, textarea, select')) {
                    selectedElement = e.target;
                    updatePropertyPanel(e.target);
                }
            }, true);
        }

        const propertyInputs = document.querySelectorAll('.property-input, .property-select, .alignment-btn');
        propertyInputs.forEach(function(input) {
            input.addEventListener('change', function() {
                applyPropertyChange(this);
            });
            
            if (input.classList.contains('alignment-btn')) {
                input.addEventListener('click', function() {
                    const siblings = this.parentElement.querySelectorAll('.alignment-btn');
                    siblings.forEach(function(btn) { btn.classList.remove('active'); });
                    this.classList.add('active');
                    
                    const alignments = ['left', 'center', 'right', 'justify'];
                    const index = Array.from(siblings).indexOf(this);
                    if (selectedElement && alignments[index]) {
                        selectedElement.style.textAlign = alignments[index];
                        autoSave();
                    }
                });
            }
        });
    }

    function updatePropertyPanel(element) {
        const propertyInputs = document.querySelectorAll('.property-input, .property-select');
        
        propertyInputs.forEach(function(input) {
            if (input.closest('.property-item')) {
            }
        });
    }

    function applyPropertyChange(input) {
        if (!selectedElement) return;

        const propertyItem = input.closest('.property-item');
        if (!propertyItem) return;

        const label = propertyItem.querySelector('.property-label');
        if (!label) return;

        const labelText = label.textContent.toLowerCase();

        if (labelText.includes('字体大小')) {
            selectedElement.style.fontSize = input.value + 'px';
        } else if (labelText.includes('字体粗细')) {
            selectedElement.style.fontWeight = input.value;
        } else if (labelText.includes('上边距')) {
            selectedElement.style.marginTop = input.value + 'px';
        } else if (labelText.includes('下边距')) {
            selectedElement.style.marginBottom = input.value + 'px';
        } else if (labelText.includes('左边距')) {
            selectedElement.style.marginLeft = input.value + 'px';
        } else if (labelText.includes('右边距')) {
            selectedElement.style.marginRight = input.value + 'px';
        }

        autoSave();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
