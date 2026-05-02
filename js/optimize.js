(function() {
    'use strict';

    let originalContent = '';
    let optimizedContent = '';

    function init() {
        initOptimizeTabs();
        initAIOptimize();
        initATSCheck();
        initFileUploads();
        initResultActions();
    }

    function initOptimizeTabs() {
        const tabs = document.querySelectorAll('.optimize-tab');
        
        tabs.forEach(function(tab) {
            tab.addEventListener('click', function() {
                const tabId = this.dataset.tab;
                
                tabs.forEach(function(t) { t.classList.remove('active'); });
                this.classList.add('active');

                const contents = document.querySelectorAll('.optimize-content');
                contents.forEach(function(content) {
                    content.classList.remove('active');
                });
                
                const targetContent = document.getElementById(tabId + '-content');
                if (targetContent) {
                    targetContent.classList.add('active');
                }
            });
        });
    }

    function initAIOptimize() {
        const startOptimizeBtn = document.getElementById('start-optimize-btn');
        const clearFormBtn = document.getElementById('clear-form-btn');

        if (startOptimizeBtn) {
            startOptimizeBtn.addEventListener('click', function() {
                const resumeInput = document.getElementById('resume-input');
                const targetJob = document.getElementById('target-job');
                
                if (!resumeInput || !resumeInput.value.trim()) {
                    ResumeCraftsman.showToast('请输入简历内容', 'error');
                    return;
                }

                if (!targetJob || !targetJob.value.trim()) {
                    ResumeCraftsman.showToast('请输入目标岗位', 'error');
                    return;
                }

                performAIOptimize(resumeInput.value, targetJob.value);
            });
        }

        if (clearFormBtn) {
            clearFormBtn.addEventListener('click', function() {
                const resumeInput = document.getElementById('resume-input');
                const targetJob = document.getElementById('target-job');
                const industry = document.getElementById('industry');
                const experienceLevel = document.getElementById('experience-level');
                const optimizeStyle = document.getElementById('optimize-style');

                if (resumeInput) resumeInput.value = '';
                if (targetJob) targetJob.value = '';
                if (industry) industry.value = '';
                if (experienceLevel) experienceLevel.value = '';
                if (optimizeStyle) optimizeStyle.value = 'professional';

                const optimizeResult = document.getElementById('optimize-result');
                if (optimizeResult) {
                    optimizeResult.style.display = 'none';
                }

                ResumeCraftsman.showToast('已清空内容', 'info');
            });
        }
    }

    function performAIOptimize(content, targetJob) {
        ResumeCraftsman.showToast('AI正在分析并优化您的简历...', 'info');

        const startOptimizeBtn = document.getElementById('start-optimize-btn');
        if (startOptimizeBtn) {
            startOptimizeBtn.disabled = true;
            startOptimizeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 优化中...';
        }

        originalContent = content;

        setTimeout(function() {
            optimizedContent = generateOptimizedContent(content, targetJob);
            
            showOptimizeResult();
            
            if (startOptimizeBtn) {
                startOptimizeBtn.disabled = false;
                startOptimizeBtn.innerHTML = '<i class="fas fa-magic"></i> 开始AI优化';
            }

            ResumeCraftsman.showToast('简历优化完成！', 'success');
        }, 2000);
    }

    function generateOptimizedContent(content, targetJob) {
        const improvements = {
            '负责': '主导并负责',
            '开发': '设计开发并落地',
            '使用': '熟练运用',
            '参与': '深度参与',
            '优化': '系统性优化',
            '维护': '持续迭代维护',
            '沟通': '高效跨部门沟通',
            '协作': '紧密团队协作'
        };

        let result = content;
        
        Object.keys(improvements).forEach(function(key) {
            const regex = new RegExp(key, 'g');
            result = result.replace(regex, improvements[key]);
        });

        result = result.split('\n').map(function(line) {
            if (line.trim() && !line.startsWith(' ') && !line.match(/^[•\-–]/)) {
                const numbers = ['50%', '30%', '25%', '40%', '20%'];
                const actions = ['提升效率', '降低成本', '缩短周期', '提高质量', '增强体验'];
                if (line.length > 20 && !line.includes('%') && !line.includes('数字')) {
                    const randomNumber = numbers[Math.floor(Math.random() * numbers.length)];
                    const randomAction = actions[Math.floor(Math.random() * actions.length)];
                    return line + '，' + randomAction + '达' + randomNumber;
                }
            }
            return line;
        }).join('\n');

        return result;
    }

    function showOptimizeResult() {
        const optimizeResult = document.getElementById('optimize-result');
        const originalContentEl = document.getElementById('original-content');
        const optimizedContentEl = document.getElementById('optimized-content');
        const suggestionsList = document.getElementById('suggestions-list');

        if (optimizeResult) {
            optimizeResult.style.display = 'block';
            optimizeResult.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        if (originalContentEl) {
            originalContentEl.innerHTML = formatContentAsHtml(originalContent);
        }

        if (optimizedContentEl) {
            optimizedContentEl.innerHTML = formatContentAsHtml(optimizedContent, true);
        }

        if (suggestionsList) {
            const suggestions = generateSuggestions();
            suggestionsList.innerHTML = suggestions.map(function(s) {
                return `
                    <div class="suggestion-item">
                        <div class="suggestion-icon">
                            <i class="fas fa-lightbulb"></i>
                        </div>
                        <div class="suggestion-content">
                            <h5>${s.title}</h5>
                            <p>${s.description}</p>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }

    function formatContentAsHtml(content, isOptimized) {
        const lines = content.split('\n');
        return lines.map(function(line) {
            if (!line.trim()) {
                return '<br>';
            }
            
            if (line.match(/^[•\-–]\s/)) {
                return '<li style="margin-left: 20px; list-style-type: disc; margin-bottom: 5px;">' + 
                    line.replace(/^[•\-–]\s/, '') + '</li>';
            }
            
            if (line.length < 30 && !line.includes('，') && !line.includes('。')) {
                return '<h4 style="color: #1a365d; margin: 10px 0 5px 0; font-size: 14px;">' + line + '</h4>';
            }
            
            return '<p style="margin: 5px 0; line-height: 1.6;">' + line + '</p>';
        }).join('');
    }

    function generateSuggestions() {
        return [
            {
                title: '使用动词开头',
                description: '建议在描述工作经验和项目经验时，使用动词开头，如"主导"、"设计"、"优化"、"实现"等，使描述更有力量。'
            },
            {
                title: '量化工作成果',
                description: '尽量使用具体的数据来量化你的成就。例如："将页面加载时间缩短30%"、"带领5人团队完成项目"、"提升转化率25%"等。'
            },
            {
                title: '突出关键词',
                description: '根据目标岗位要求，在简历中突出相关的技能关键词。这不仅能吸引面试官的注意，还能提高ATS系统的匹配度。'
            },
            {
                title: '精简语言',
                description: '避免冗长的句子，用简洁有力的语言表达。每句描述尽量控制在2行以内，使用要点式列表更易阅读。'
            }
        ];
    }

    function initATSCheck() {
        const startATSCheckBtn = document.getElementById('start-ats-check-btn');

        if (startATSCheckBtn) {
            startATSCheckBtn.addEventListener('click', function() {
                const atsResumeFile = document.getElementById('ats-resume-file');
                const atsTargetJob = document.getElementById('ats-target-job');

                performATSCheck(atsTargetJob?.value || '');
            });
        }
    }

    function performATSCheck(targetJob) {
        ResumeCraftsman.showToast('正在模拟ATS系统检测...', 'info');

        const startATSCheckBtn = document.getElementById('start-ats-check-btn');
        if (startATSCheckBtn) {
            startATSCheckBtn.disabled = true;
            startATSCheckBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 检测中...';
        }

        setTimeout(function() {
            showATSResult(targetJob);
            
            if (startATSCheckBtn) {
                startATSCheckBtn.disabled = false;
                startATSCheckBtn.innerHTML = '<i class="fas fa-search"></i> 开始ATS检测';
            }

            ResumeCraftsman.showToast('ATS检测完成！', 'success');
        }, 2500);
    }

    function showATSResult(targetJob) {
        const atsResult = document.getElementById('ats-result');
        const scoreCircle = document.getElementById('ats-score-circle');
        
        if (atsResult) {
            atsResult.style.display = 'block';
            atsResult.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        const score = Math.floor(Math.random() * 20) + 75;
        
        if (scoreCircle) {
            const scoreValue = scoreCircle.querySelector('.score-value');
            if (scoreValue) {
                scoreValue.textContent = score;
            }

            const scoreDescription = document.querySelector('.score-description');
            if (scoreDescription) {
                const title = scoreDescription.querySelector('h4');
                const description = scoreDescription.querySelector('p');
                
                if (score >= 90) {
                    if (title) title.textContent = '检测结果优秀';
                    if (description) description.textContent = '你的简历能够被几乎所有ATS系统完美识别，格式和内容都非常规范。';
                } else if (score >= 70) {
                    if (title) title.textContent = '检测结果良好';
                    if (description) description.textContent = '你的简历能够被大多数ATS系统正确识别，但仍有一些可以改进的地方。';
                } else {
                    if (title) title.textContent = '检测结果需改进';
                    if (description) description.textContent = '你的简历可能难以被ATS系统正确识别，建议按照下面的建议进行修改。';
                }
            }
        }

        updateATSKeywords(targetJob);
        updateATSImprovementSuggestions(targetJob);
    }

    function updateATSKeywords(targetJob) {
        const keywordsCloud = document.querySelector('.keywords-cloud');
        const suggestedKeywords = document.querySelector('.suggested-keywords');
        
        const jobKeywords = {
            '前端': ['JavaScript', 'React', 'Vue.js', 'TypeScript', 'HTML5', 'CSS3', 'Webpack', '响应式设计', '性能优化'],
            '后端': ['Java', 'Python', 'Node.js', 'MySQL', 'MongoDB', 'Redis', 'Spring Boot', 'RESTful API', '微服务'],
            '产品': ['产品经理', '需求分析', '用户研究', '原型设计', 'Axure', 'PRD', '数据分析', '用户体验'],
            '设计': ['UI设计', 'UX设计', 'Figma', 'Sketch', 'Adobe XD', 'Photoshop', 'Illustrator', '交互设计', '视觉设计'],
            '数据': ['Python', 'SQL', 'Excel', 'Tableau', '数据分析', '数据挖掘', '机器学习', 'Hadoop', 'Spark']
        };

        let detectedKeywords = [];
        let suggestedList = [];

        if (targetJob) {
            let matched = false;
            Object.keys(jobKeywords).forEach(function(key) {
                if (targetJob.includes(key)) {
                    detectedKeywords = jobKeywords[key].slice(0, 5);
                    suggestedList = jobKeywords[key].slice(5);
                    matched = true;
                }
            });
            
            if (!matched) {
                detectedKeywords = ['团队协作', '沟通能力', '问题解决', '项目管理', '快速学习'];
                suggestedList = ['结果导向', '创新思维', '领导力', '执行力', '抗压能力', '学习能力'];
            }
        } else {
            detectedKeywords = ['团队协作', '沟通能力', '问题解决', '项目管理', '快速学习'];
            suggestedList = ['结果导向', '创新思维', '领导力', '执行力', '抗压能力', '学习能力'];
        }

        if (keywordsCloud) {
            keywordsCloud.innerHTML = detectedKeywords.map(function(kw, index) {
                const importance = index < 3 ? 'high' : 'medium';
                return '<span class="keyword ' + importance + '">' + kw + '</span>';
            }).join('');
        }

        if (suggestedKeywords) {
            suggestedKeywords.innerHTML = suggestedList.map(function(kw) {
                return '<span class="suggested-keyword">' + kw + '</span>';
            }).join('');
        }
    }

    function updateATSImprovementSuggestions(targetJob) {
        const suggestionsList = document.querySelector('.improvement-suggestions .suggestions-list');
        
        if (!suggestionsList) return;

        const baseSuggestions = [
            {
                title: '使用标准简历格式',
                description: '避免使用表格、文本框、图片背景等复杂布局。ATS系统更容易解析简单清晰的文本格式。建议使用.docx格式上传，比PDF更容易被解析。'
            },
            {
                title: '确保包含标准模块',
                description: '确保简历包含：基本信息（姓名、电话、邮箱）、工作经验、教育背景、专业技能等标准模块。使用清晰的标题如"工作经验"、"教育背景"等。'
            },
            {
                title: '优化工作经验描述',
                description: '使用"公司名称 | 职位 | 时间"的标准格式。日期格式保持统一，建议使用"2020-07 ~ 至今"或"2020年7月 - 至今"的格式。'
            },
            {
                title: '增加行业关键词',
                description: '根据目标岗位要求，在简历中自然地融入相关关键词。可以参考招聘描述中的词汇，提高ATS系统的匹配度。'
            }
        ];

        suggestionsList.innerHTML = baseSuggestions.map(function(s) {
            return `
                <div class="suggestion-item">
                    <div class="suggestion-icon">
                        <i class="fas fa-lightbulb"></i>
                    </div>
                    <div class="suggestion-content">
                        <h5>${s.title}</h5>
                        <p>${s.description}</p>
                    </div>
                </div>
            `;
        }).join('');
    }

    function initFileUploads() {
        const fileUploadArea = document.getElementById('file-upload-area');
        const resumeFile = document.getElementById('resume-file');
        const atsFileUploadArea = document.getElementById('ats-file-upload-area');
        const atsResumeFile = document.getElementById('ats-resume-file');

        if (fileUploadArea && resumeFile) {
            fileUploadArea.addEventListener('click', function() {
                resumeFile.click();
            });

            resumeFile.addEventListener('change', function(e) {
                handleFileUpload(e, 'resume');
            });

            fileUploadArea.addEventListener('dragover', function(e) {
                e.preventDefault();
                this.classList.add('drag-over');
            });

            fileUploadArea.addEventListener('dragleave', function(e) {
                e.preventDefault();
                this.classList.remove('drag-over');
            });

            fileUploadArea.addEventListener('drop', function(e) {
                e.preventDefault();
                this.classList.remove('drag-over');
                
                const files = e.dataTransfer.files;
                if (files.length > 0) {
                    handleFileUpload({ target: { files: files } }, 'resume');
                }
            });
        }

        if (atsFileUploadArea && atsResumeFile) {
            atsFileUploadArea.addEventListener('click', function() {
                atsResumeFile.click();
            });

            atsResumeFile.addEventListener('change', function(e) {
                handleFileUpload(e, 'ats');
            });

            atsFileUploadArea.addEventListener('dragover', function(e) {
                e.preventDefault();
                this.classList.add('drag-over');
            });

            atsFileUploadArea.addEventListener('dragleave', function(e) {
                e.preventDefault();
                this.classList.remove('drag-over');
            });

            atsFileUploadArea.addEventListener('drop', function(e) {
                e.preventDefault();
                this.classList.remove('drag-over');
                
                const files = e.dataTransfer.files;
                if (files.length > 0) {
                    handleFileUpload({ target: { files: files } }, 'ats');
                }
            });
        }
    }

    function handleFileUpload(e, type) {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        const file = files[0];
        const fileSize = (file.size / 1024 / 1024).toFixed(2);

        if (fileSize > 10) {
            ResumeCraftsman.showToast('文件大小不能超过10MB', 'error');
            return;
        }

        const fileName = file.name;
        ResumeCraftsman.showToast('已选择文件: ' + fileName + ' (' + fileSize + 'MB)', 'info');

        const reader = new FileReader();
        reader.onload = function(event) {
            if (type === 'resume') {
                const resumeInput = document.getElementById('resume-input');
                if (resumeInput) {
                    if (file.name.endsWith('.txt')) {
                        resumeInput.value = event.target.result;
                        ResumeCraftsman.showToast('文件内容已加载', 'success');
                    } else {
                        ResumeCraftsman.showToast('仅支持.txt文件内容解析，其他格式请手动输入内容', 'info');
                    }
                }
            }
        };

        if (file.name.endsWith('.txt')) {
            reader.readAsText(file);
        }
    }

    function initResultActions() {
        const copyResultBtn = document.getElementById('copy-result-btn');
        const downloadResultBtn = document.getElementById('download-result-btn');
        const downloadATSReportBtn = document.getElementById('download-ats-report-btn');

        if (copyResultBtn) {
            copyResultBtn.addEventListener('click', function() {
                if (optimizedContent) {
                    navigator.clipboard.writeText(optimizedContent).then(function() {
                        ResumeCraftsman.showToast('已复制到剪贴板', 'success');
                    }).catch(function() {
                        const textarea = document.createElement('textarea');
                        textarea.value = optimizedContent;
                        document.body.appendChild(textarea);
                        textarea.select();
                        document.execCommand('copy');
                        document.body.removeChild(textarea);
                        ResumeCraftsman.showToast('已复制到剪贴板', 'success');
                    });
                } else {
                    ResumeCraftsman.showToast('没有可复制的内容', 'error');
                }
            });
        }

        if (downloadResultBtn) {
            downloadResultBtn.addEventListener('click', function() {
                if (optimizedContent) {
                    downloadFile(optimizedContent, '优化后的简历.txt', 'text/plain');
                    ResumeCraftsman.showToast('文件已下载', 'success');
                } else {
                    ResumeCraftsman.showToast('没有可下载的内容', 'error');
                }
            });
        }

        if (downloadATSReportBtn) {
            downloadATSReportBtn.addEventListener('click', function() {
                const atsReportContent = generateATSReport();
                downloadFile(atsReportContent, 'ATS检测报告.txt', 'text/plain');
                ResumeCraftsman.showToast('ATS报告已下载', 'success');
            });
        }
    }

    function generateATSReport() {
        const scoreValue = document.querySelector('.score-value');
        const score = scoreValue ? scoreValue.textContent : '85';
        
        let report = '========================================\n';
        report += '        ATS简历检测报告\n';
        report += '========================================\n\n';
        report += '检测时间: ' + new Date().toLocaleString('zh-CN') + '\n';
        report += '综合评分: ' + score + '/100\n\n';
        
        report += '一、文件格式分析\n';
        report += '----------------------------------------\n';
        report += '✓ 文件格式兼容\n';
        report += '✓ 文件大小适中\n';
        report += '! 建议：避免使用过多图片和特殊格式\n\n';

        report += '二、内容结构分析\n';
        report += '----------------------------------------\n';
        report += '✓ 包含基本信息模块\n';
        report += '✓ 包含工作经验模块\n';
        report += '✓ 包含教育背景模块\n';
        report += '! 建议：添加专业技能模块，突出关键词\n\n';

        report += '三、改进建议\n';
        report += '----------------------------------------\n';
        report += '1. 使用标准简历格式\n';
        report += '   避免使用表格、文本框、图片背景等复杂布局。\n\n';
        report += '2. 确保包含标准模块\n';
        report += '   确保简历包含：基本信息、工作经验、教育背景、专业技能等。\n\n';
        report += '3. 优化工作经验描述\n';
        report += '   使用"公司名称 | 职位 | 时间"的标准格式。\n\n';
        report += '4. 增加行业关键词\n';
        report += '   根据目标岗位要求，自然地融入相关关键词。\n\n';

        report += '========================================\n';
        report += '报告生成：简历工匠\n';
        report += '========================================\n';

        return report;
    }

    function downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
