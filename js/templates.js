(function() {
    'use strict';

    let currentIndustryFilter = 'all';
    let currentStyleFilter = 'all';
    let currentSort = 'popular';
    let selectedTemplateId = null;

    function init() {
        initFilters();
        initTemplateCards();
        initSort();
        updateTemplateCount();
    }

    function initFilters() {
        const industryButtons = document.querySelectorAll('.filter-section:first-child .filter-option');
        const styleButtons = document.querySelectorAll('.filter-section:nth-child(2) .filter-option');

        industryButtons.forEach(function(btn) {
            btn.addEventListener('click', function() {
                industryButtons.forEach(function(b) { b.classList.remove('active'); });
                this.classList.add('active');
                currentIndustryFilter = this.dataset.filter;
                filterTemplates();
            });
        });

        styleButtons.forEach(function(btn) {
            btn.addEventListener('click', function() {
                styleButtons.forEach(function(b) { b.classList.remove('active'); });
                this.classList.add('active');
                currentStyleFilter = this.dataset.filter;
                filterTemplates();
            });
        });
    }

    function filterTemplates() {
        const templates = document.querySelectorAll('.template-card');
        let visibleCount = 0;

        templates.forEach(function(template) {
            const industry = template.dataset.industry;
            const style = template.dataset.style;

            const industryMatch = currentIndustryFilter === 'all' || industry === currentIndustryFilter;
            const styleMatch = currentStyleFilter === 'all' || style === currentStyleFilter;

            if (industryMatch && styleMatch) {
                template.style.display = 'block';
                visibleCount++;
            } else {
                template.style.display = 'none';
            }
        });

        updateTemplateCount(visibleCount);
    }

    function updateTemplateCount(count) {
        const countElement = document.getElementById('template-count');
        if (countElement) {
            const visibleCount = count !== undefined ? count : 
                document.querySelectorAll('.template-card[style*="display: block"], .template-card:not([style])').length;
            countElement.textContent = visibleCount;
        }
    }

    function initSort() {
        const sortSelect = document.getElementById('sort-select');
        if (sortSelect) {
            sortSelect.addEventListener('change', function() {
                currentSort = this.value;
                sortTemplates();
            });
        }
    }

    function sortTemplates() {
        const container = document.getElementById('templates-grid');
        if (!container) return;

        const templates = Array.from(container.querySelectorAll('.template-card'));
        
        templates.sort(function(a, b) {
            switch(currentSort) {
                case 'newest':
                    return Math.random() - 0.5;
                case 'downloads':
                    return Math.random() - 0.5;
                case 'popular':
                default:
                    return Math.random() - 0.5;
            }
        });

        templates.forEach(function(template) {
            container.appendChild(template);
        });
    }

    function initTemplateCards() {
        document.addEventListener('click', function(e) {
            const previewBtn = e.target.closest('.preview-template');
            const useBtn = e.target.closest('.use-template');
            const useTemplateBtn = e.target.closest('#use-template-btn');
            const closePreviewBtn = e.target.closest('#close-preview-btn');

            if (previewBtn) {
                const card = previewBtn.closest('.template-card');
                if (card) {
                    showTemplatePreview(card);
                }
            }

            if (useBtn) {
                const card = useBtn.closest('.template-card');
                if (card) {
                    const index = Array.from(document.querySelectorAll('.template-card')).indexOf(card);
                    useTemplate(index);
                }
            }

            if (useTemplateBtn && selectedTemplateId !== null) {
                useTemplate(selectedTemplateId);
                closeTemplatePreviewModal();
            }

            if (closePreviewBtn) {
                closeTemplatePreviewModal();
            }
        });

        const closeModal = document.getElementById('close-preview-modal');
        if (closeModal) {
            closeModal.addEventListener('click', closeTemplatePreviewModal);
        }
    }

    function showTemplatePreview(card) {
        const modal = document.getElementById('template-preview-modal');
        const previewContainer = document.querySelector('.template-preview-full');
        
        if (!modal || !previewContainer) return;

        const cardIndex = Array.from(document.querySelectorAll('.template-card')).indexOf(card);
        selectedTemplateId = cardIndex;

        const previewContent = card.querySelector('.template-preview').cloneNode(true);
        const cardInfo = card.querySelector('.template-card-info');
        
        const title = cardInfo.querySelector('h4').textContent;
        const description = cardInfo.querySelector('p').textContent;
        const tags = Array.from(cardInfo.querySelectorAll('.tag')).map(function(t) {
            return t.textContent;
        });

        previewContainer.innerHTML = '';
        
        const previewWrapper = document.createElement('div');
        previewWrapper.className = 'template-preview-wrapper';
        previewWrapper.style.display = 'flex';
        previewWrapper.style.gap = '30px';
        previewWrapper.style.alignItems = 'flex-start';

        const previewBox = document.createElement('div');
        previewBox.className = 'template-preview-large';
        previewBox.style.flex = '1';
        previewBox.style.maxWidth = '50%';
        previewBox.style.border = '1px solid #e2e8f0';
        previewBox.style.borderRadius = '8px';
        previewBox.style.overflow = 'hidden';
        previewBox.style.padding = '20px';
        previewBox.style.background = '#f8f9fa';
        previewBox.appendChild(previewContent);

        const infoBox = document.createElement('div');
        infoBox.className = 'template-info-large';
        infoBox.style.flex = '1';
        infoBox.innerHTML = `
            <h3 style="margin-bottom: 15px; color: #1a365d;">${title}</h3>
            <p style="margin-bottom: 20px; color: #666; line-height: 1.6;">${description}</p>
            <div style="margin-bottom: 20px;">
                <h4 style="margin-bottom: 10px; color: #1a365d;">适用标签</h4>
                <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                    ${tags.map(function(tag) {
                        return `<span class="tag">${tag}</span>`;
                    }).join('')}
                </div>
            </div>
            <div style="margin-bottom: 20px;">
                <h4 style="margin-bottom: 10px; color: #1a365d;">模板特点</h4>
                <ul style="color: #666; line-height: 1.8; padding-left: 20px;">
                    <li>专业简洁的设计风格</li>
                    <li>清晰的信息层次结构</li>
                    <li>ATS系统友好的布局</li>
                    <li>便于打印和导出PDF</li>
                    <li>完全可自定义内容</li>
                </ul>
            </div>
        `;

        previewWrapper.appendChild(previewBox);
        previewWrapper.appendChild(infoBox);
        previewContainer.appendChild(previewWrapper);

        ResumeCraftsman.openModal(modal);
    }

    function closeTemplatePreviewModal() {
        const modal = document.getElementById('template-preview-modal');
        if (modal) {
            ResumeCraftsman.closeModal(modal);
        }
        selectedTemplateId = null;
    }

    function useTemplate(templateIndex) {
        const templates = [
            {
                id: 1,
                name: '技术精英',
                color: '#1a365d',
                layout: 'sidebar'
            },
            {
                id: 2,
                name: '现代简约',
                color: '#2a4365',
                layout: 'header'
            },
            {
                id: 3,
                name: '专业商务',
                color: '#2c5282',
                layout: 'centered'
            },
            {
                id: 4,
                name: '创意设计',
                color: '#1a365d',
                layout: 'twocolumn'
            },
            {
                id: 5,
                name: '优雅大气',
                color: '#2c5282',
                layout: 'simple'
            },
            {
                id: 6,
                name: '专业商务',
                color: '#1a365d',
                layout: 'header'
            }
        ];

        const template = templates[templateIndex % templates.length];
        
        ResumeCraftsman.saveToLocalStorage('selectedTemplate', template);
        
        ResumeCraftsman.showToast(`已选择"${template.name}"模板`, 'success');
        
        setTimeout(function() {
            window.location.href = 'editor.html';
        }, 800);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
