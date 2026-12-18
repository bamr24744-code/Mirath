// ============================================
// UI Rendering Engine - Template Literals Magic
// ============================================

/**
 * الدالة الرئيسية لعرض الخطوة الحالية
 */
function renderCurrentStep() {
    const container = document.getElementById('app-container');
    if (!container) return;
    
    let html = '';
    
    // 1. شريط التقدم (يظهر دائماً)
    html += renderStepIndicator();
    
    // 2. محتوى الخطوة الحالية
    switch (appState.currentStep) {
        case 1: html += renderStep1_Financials(); break;
        case 2: html += renderStep2_SpouseAndChildren(); break;
        case 3: html += renderStep3_Parents(); break;
        case 4: html += renderStep4_Siblings(); break;
        case 5: html += renderStep5_SpecialCases(); break;
        case 6: html += renderStep6_Results(); break;
    }
    
    // 3. أزرار التنقل (لا تظهر في الخطوة الأخيرة)
    if (appState.currentStep < appState.totalSteps) {
        html += renderNavigationButtons();
    }
    
    container.innerHTML = html;
    
    // 4. ربط الأحداث بعد حقن HTML
    attachEventListeners();
}

/**
 * شريط التقدم العلوي
 */
function renderStepIndicator() {
    const steps = [
        { num: 1, title: 'التركة', icon: '💰' },
        { num: 2, title: 'الزوج/الأبناء', icon: '👨‍👩‍👧' },
        { num: 3, title: 'الوالدان', icon: '👴' },
        { num: 4, title: 'الإخوة', icon: '👥' },
        { num: 5, title: 'حالات خاصة', icon: '⚖️' },
        { num: 6, title: 'النتيجة', icon: '📊' }
    ];


            /**
         * التحقق مما إذا كان اختيار وارث معين سيتعارض مع الورثة المختارين حالياً
         * @param {string} heirId - معرّف الوارث المراد اختياره
         * @returns {Object|null} رسالة التعارض أو null
         */
        function checkMutualExclusion(heirId) {
            // ابحث عن المجموعة التي ينتمي إليها هذا الوارث
            for (const group of MUTUALLY_EXCLUSIVE_GROUPS) {
                if (group.includes(heirId)) {
                    // تحقق إذا كان أي وارث آخر من نفس المجموعة مختاراً
                    const conflicting = group.find(id => 
                        id !== heirId && 
                        appState.selectedHeirs[id]?.checked
                    );

                    if (conflicting) {
                        // ابحث عن اسم الوارث المتعارض
                        const allHeirs = [
                            ...(appState.heirsData?.furoodHeirs || []),
                            ...(appState.heirsData?.asabaHeirs || [])
                        ];
                        const conflictingHeir = allHeirs.find(h => h.id === conflicting);
                        return {
                            conflicting: conflicting,
                            conflictingLabel: conflictingHeir?.label || conflicting
                        };
                    }
                }
            }
            return null;
        }

        /**
         * دالة محدثة لمعالجة تبديل اختيار وارث - مع التحقق من التعارض
         */
        function handleHeirToggle(heirId, isChecked) {
            if (isChecked) {
                // قبل الاختيار، تحقق من التعارض
                const conflict = checkMutualExclusion(heirId);
                if (conflict) {
                    showToast(
                        `⚠️ لا يمكن اختيار هذا الوارث مع: ${conflict.conflictingLabel}`,
                        'error'
                    );
                    // أعد checkbox إلى حالته السابقة
                    const checkbox = document.getElementById(heirId);
                    if (checkbox) checkbox.checked = false;
                    return;
                }
            }

            updateHeirSelection(heirId, 'checked', isChecked);

            // تحديث مظهر البطاقة
            const card = document.querySelector(`.heir-card[data-id="${heirId}"]`);
            if (card) {
                card.classList.toggle('selected', isChecked);
            }
        }
    
    return `
        <div class="step-indicator">
            ${steps.map(step => `
                <div class="step-item ${step.num === appState.currentStep ? 'active' : ''} ${step.num < appState.currentStep ? 'completed' : ''}"
                     onclick="goToStep(${step.num})">
                    <div class="step-number">${step.icon}</div>
                    <div class="step-title">${step.title}</div>
                </div>
            `).join('')}
        </div>
    `;
}

/**
 * الخطوة 1: البيانات المالية
 */
function renderStep1_Financials() {
    const { estateValue, debtsValue, bequestValue, netEstate } = appState.financials;
    
    return `
        <div class="step-container">
            <h2 class="step-title-main">💰 الخطوة 1: بيانات التركة</h2>
            <p class="step-description">أدخل قيمة التركة والديون والوصية إن وجدت</p>
            
            <div class="financial-form">
                <div class="form-group">
                    <label for="estateValue">
                        <i class="fas fa-money-bill-wave"></i>
                        قيمة التركة الإجمالية (جنيه)
                    </label>
                    <!-- ✅ الكود الجديد: استخدام onchange بدلاً من oninput -->
                    <input type="number" id="estateValue" 
                           value="${estateValue || ''}" 
                           placeholder="مثال: 500000"
                           min="0" step="1000"
                           onchange="handleFinancialChange('estateValue', this.value)">
                </div>
                
                <div class="form-group">
                    <label for="debtsValue">
                        <i class="fas fa-file-invoice-dollar"></i>
                        الديون المستحقة على المتوفى (جنيه)
                    </label>
                    <input type="number" id="debtsValue" 
                        value="${debtsValue || ''}" 
                        placeholder="مثال: 50000"
                        min="0" step="1000"
                        onchange="handleFinancialChange('debtsValue', this.value)">
                </div>
                
                <div class="form-group">
                    <label for="bequestValue">
                        <i class="fas fa-scroll"></i>
                        الوصية الواجبة أو الاختيارية (جنيه)
                    </label>
                    <input type="number" id="bequestValue" 
                        value="${bequestValue || ''}" 
                        placeholder="مثال: 20000"
                        min="0" step="1000"
                        onchange="handleFinancialChange('bequestValue', this.value)">
                </div>
                
                <div class="net-estate-box">
                    <div class="net-label">صافي التركة القابلة للتوزيع:</div>
                    <div class="net-value">${netEstate.toLocaleString('ar-EG')} جنيه</div>
                </div>
            </div>
            
            <div class="sample-cases-section">
                <h3><i class="fas fa-flask"></i> أو جرّب قضية تجريبية:</h3>
                <div class="sample-cases-grid">
                    ${renderSampleCasesList()}
                </div>
            </div>
        </div>
    `;
}

/**
 * عرض قائمة القضايا التجريبية
 */
function renderSampleCasesList() {
    if (!appState.sampleCases || appState.sampleCases.length === 0) {
        return '<p class="no-cases">لا توجد قضايا تجريبية متاحة</p>';
    }
    
    return appState.sampleCases.map(c => `
        <div class="sample-case-card" onclick="loadSampleCase(${c.id})">
            <div class="case-title">${c.title}</div>
            <div class="case-value">${c.net_estate.toLocaleString('ar-EG')} جنيه</div>
        </div>
    `).join('');
}

/**
 * الخطوة 2: الزوج/الزوجة + الأبناء
 */
function renderStep2_SpouseAndChildren() {
    const heirs = appState.heirsData;
    if (!heirs) return '<p>جاري تحميل البيانات...</p>';
    
    const spouseAndChildren = [
        ...heirs.furoodHeirs.filter(h => 
            ['husband', 'wife', 'son', 'daughter', 'daughterOfSon'].includes(h.key)
        )
    ];
    
    return `
        <div class="step-container">
            <h2 class="step-title-main">👨‍👩‍👧 الخطوة 2: الزوج/الزوجة والأبناء</h2>
            <p class="step-description">اختر الورثة من هذه الفئة وحدد العدد</p>
            
            <div class="heirs-grid">
                ${spouseAndChildren.map(heir => renderHeirCard(heir)).join('')}
            </div>
        </div>
    `;
}

/**
 * الخطوة 3: الآباء والأجداد
 */
function renderStep3_Parents() {
    const heirs = appState.heirsData;
    const parents = heirs.furoodHeirs.filter(h => 
        ['father', 'mother', 'grandfather', 'grandmother'].includes(h.key)
    );
    
    return `
        <div class="step-container">
            <h2 class="step-title-main">👴 الخطوة 3: الآباء والأجداد</h2>
            <p class="step-description">اختر من هذه الفئة إن وجدوا</p>
            
            <div class="heirs-grid">
                ${parents.map(heir => renderHeirCard(heir)).join('')}
            </div>
        </div>
    `;
}

/**
 * الخطوة 4: الإخوة والأخوات
 */
function renderStep4_Siblings() {
    const heirs = appState.heirsData;
    const siblings = heirs.furoodHeirs.filter(h => 
        ['brotherUterine', 'sisterUterine', 'sisterFull', 'sisterConsanguine'].includes(h.key)
    );
    
    return `
        <div class="step-container">
            <h2 class="step-title-main">👥 الخطوة 4: الإخوة والأخوات</h2>
            <p class="step-description">اختر من هذه الفئة إن وجدوا</p>
            
            <div class="heirs-grid">
                ${siblings.map(heir => renderHeirCard(heir)).join('')}
            </div>
        </div>
    `;
}

/**
 * الخطوة 5: الحالات الخاصة
 */
function renderStep5_SpecialCases() {
    const heirs = appState.heirsData;
    const special = heirs.specialHeirs || [];
    
    return `
        <div class="step-container">
            <h2 class="step-title-main">⚖️ الخطوة 5: حالات خاصة (اختياري)</h2>
            <p class="step-description">اختر أي حالات خاصة تنطبق على القضية</p>
            
            <div class="heirs-grid special-grid">
                ${special.map(heir => renderHeirCard(heir)).join('')}
            </div>
            
            <div class="info-box">
                <i class="fas fa-info-circle"></i>
                <span>هذه الحالات اختيارية. إذا لم تنطبق أي حالة على قضيتك، انتقل للخطوة التالية.</span>
            </div>
        </div>
    `;
}

/**
 * الخطوة 6: النتائج
 */
function renderStep6_Results() {
    const result = appState.calculationResult;
    
    // 🆕 إذا كانت هناك رسالة خطأ من المحرك، اعرضها
function renderStep6_Results() {
    const result = appState.calculationResult;
    
    // 🛡️ حماية 1: إذا لم يتم الحساب بعد، نفعله الآن
    if (!result) {
        const heirsInput = gatherHeirsForEngine();
        
        if (heirsInput.length === 0 || appState.financials.netEstate <= 0) {
            return `
                <div class="step-container">
                    <div class="empty-results">
                        <i class="fas fa-exclamation-triangle"></i>
                        <h2>لا توجد بيانات كافية للحساب</h2>
                        <p>يرجى العودة للخطوات السابقة وإدخال البيانات المطلوبة</p>
                        <button onclick="goToStep(1)" class="btn-primary">
                            <i class="fas fa-arrow-right"></i> العودة لإدخال البيانات
                        </button>
                    </div>
                </div>
            `;
        }
        
        // حساب الميراث وتخزين النتيجة
        appState.calculationResult = calculateMirath(heirsInput, appState.financials.netEstate);
        return renderStep6_Results(); // إعادة العرض بعد الحساب
    }
    
    // 🛡️ حماية 2: إذا كانت هناك رسالة خطأ من المحرك
    if (result.error && result.errorMessage) {
        return `
            <div class="step-container">
                <div class="error-screen">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h2>خطأ في اختيار الورثة</h2>
                    <p class="error-message">${result.errorMessage}</p>
                    <button onclick="goToStep(2)" class="btn-primary">
                        <i class="fas fa-arrow-right"></i> العودة لتصحيح الاختيار
                    </button>
                </div>
            </div>
        `;
    }
    
    // 🛡️ حماية 3: التحقق من وجود status قبل استخدامه
    if (!result.status) {
        return `
            <div class="step-container">
                <div class="error-screen">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h2>خطأ غير متوقع في الحساب</h2>
                    <button onclick="resetAll()" class="btn-primary">
                        <i class="fas fa-redo"></i> البدء من جديد
                    </button>
                </div>
            </div>
        `;
    }
    
    // ✅ الآن نضمن أن result.status موجود، نكمل العرض الطبيعي
    return `
        <div class="step-container">
            <h2 class="step-title-main">📊 النتيجة النهائية</h2>
            
            <div class="results-summary">
                <div class="summary-item">
                    <div class="summary-label">حالة المسألة</div>
                    <div class="summary-value status-badge">${result.status}</div>
                </div>
                <div class="summary-item">
                    <div class="summary-label">صافي التركة</div>
                    <div class="summary-value">${appState.financials.netEstate.toLocaleString('ar-EG')} جنيه</div>
                </div>
                <div class="summary-item">
                    <div class="summary-label">إجمالي الموزع</div>
                    <div class="summary-value">${result.totalDist.toLocaleString('ar-EG')} جنيه</div>
                </div>
            </div>
            
            <!-- باقي الجدول كما هو -->
            <div class="results-table-container">
                <table class="results-table">
                    <thead>
                        <tr>
                            <th>الوارث</th>
                            <th>العدد</th>
                            <th>الحالة</th>
                            <th>السبب</th>
                            <th>النسبة</th>
                            <th>المبلغ</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${result.rows.map(row => `
                            <tr class="${row.status === 'محجوب' ? 'blocked-row' : 'eligible-row'}">
                                <td><strong>${row.name}</strong></td>
                                <td>${row.count}</td>
                                <td>
                                    <span class="status-badge ${row.status === 'محجوب' ? 'blocked' : 'eligible'}">
                                        ${row.status}
                                    </span>
                                </td>
                                <td class="reason-cell">${row.reason}</td>
                                <td class="pct-cell">${row.pct}</td>
                                <td class="amount-cell">${row.amount.toLocaleString('ar-EG')} ج</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            
            <div class="results-actions">
                <button onclick="saveCurrentCase()" class="btn-success">
                    <i class="fas fa-save"></i> حفظ القضية
                </button>
                <button onclick="resetAll()" class="btn-secondary">
                    <i class="fas fa-redo"></i> قضية جديدة
                </button>
            </div>
        </div>
    `;

        appState.calculationResult = calculateMirath(heirsInput, appState.financials.netEstate);
        return renderStep6_Results(); // إعادة العرض بعد الحساب
    }
    
    return `
        <div class="step-container">
            <h2 class="step-title-main">📊 النتيجة النهائية</h2>
            
            <div class="results-summary">
                <div class="summary-item">
                    <div class="summary-label">حالة المسألة</div>
                    <div class="summary-value status-badge">${result.status}</div>
                </div>
                <div class="summary-item">
                    <div class="summary-label">صافي التركة</div>
                    <div class="summary-value">${appState.financials.netEstate.toLocaleString('ar-EG')} جنيه</div>
                </div>
                <div class="summary-item">
                    <div class="summary-label">إجمالي الموزع</div>
                    <div class="summary-value">${result.totalDist.toLocaleString('ar-EG')} جنيه</div>
                </div>
            </div>
            
            <div class="results-table-container">
                <table class="results-table">
                    <thead>
                        <tr>
                            <th>الوارث</th>
                            <th>العدد</th>
                            <th>الحالة</th>
                            <th>السبب</th>
                            <th>النسبة</th>
                            <th>المبلغ</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${result.rows.map(row => `
                            <tr class="${row.status === 'محجوب' ? 'blocked-row' : 'eligible-row'}">
                                <td><strong>${row.name}</strong></td>
                                <td>${row.count}</td>
                                <td>
                                    <span class="status-badge ${row.status === 'محجوب' ? 'blocked' : 'eligible'}">
                                        ${row.status}
                                    </span>
                                </td>
                                <td class="reason-cell">${row.reason}</td>
                                <td class="pct-cell">${row.pct}</td>
                                <td class="amount-cell">${row.amount.toLocaleString('ar-EG')} ج</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            
            <div class="results-actions">
                <button onclick="saveCurrentCase()" class="btn-success">
                    <i class="fas fa-save"></i> حفظ القضية
                </button>
                <button onclick="resetAll()" class="btn-secondary">
                    <i class="fas fa-redo"></i> قضية جديدة
                </button>
            </div>
        </div>
    `;
}

/**
 * 🎨 بطاقة وارث واحدة - قلب حل مشكلة القوالب!
 * لاحظ كيف أصبحت نظيفة ومقروءة
 */
function renderHeirCard(heir) {
    const state = appState.selectedHeirs[heir.id] || { checked: false, count: 1 };
    const isChecked = state.checked;
    const countValue = state.count || heir.countPlaceholder || '1';
    const inputType = heir.type === 'radio' ? 'radio' : 'checkbox';
    
    return `
        <div class="heir-card ${isChecked ? 'selected' : ''}" data-id="${heir.id}">
            <div class="heir-header">
                <input type="${inputType}" 
                       id="${heir.id}" 
                       name="${heir.name || heir.id}" 
                       value="${heir.value || 'yes'}" 
                       ${isChecked ? 'checked' : ''}
                       onchange="handleHeirToggle('${heir.id}', this.checked)">
                
                <label for="${heir.id}" class="heir-label">
                    ${heir.label}
                </label>
                
                ${heir.tooltip ? `
                    <span class="tooltip-icon" title="${heir.tooltip}">
                        <i class="fas fa-question-circle"></i>
                    </span>
                ` : ''}
            </div>
            
            ${heir.hasCount ? `
                <div class="heir-count">
                    <label>العدد:</label>
                    <input type="number" 
                           min="${heir.countMin || 1}" 
                           max="${heir.countMax || 99}" 
                           value="${countValue}"
                           oninput="handleHeirCount('${heir.id}', this.value)">
                </div>
            ` : ''}
        </div>
    `;
}

/**
 * أزرار التنقل بين الخطوات
 */
function renderNavigationButtons() {
    return `
        <div class="navigation-buttons">
            <button onclick="goToPreviousStep()" 
                    class="btn-secondary" 
                    ${appState.currentStep === 1 ? 'disabled' : ''}>
                <i class="fas fa-arrow-right"></i> السابق
            </button>
            
            ${appState.currentStep === appState.totalSteps - 1 ? `
                <button onclick="calculateAndShowResults()" class="btn-primary">
                    <i class="fas fa-calculator"></i> احسب الميراث
                </button>
            ` : `
                <button onclick="goToNextStep()" class="btn-primary">
                    التالي <i class="fas fa-arrow-left"></i>
                </button>
            `}
        </div>
    `;
}

/**
 * إشعار Toast
 */
function showToast(message, type = 'info') {
    const existingToast = document.querySelector('.toast');
    if (existingToast) existingToast.remove();
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'times-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

/**
 * ربط الأحداث بعد حقن HTML
 */
// ✅ الكود الجديد: دالة مبسطة بدون event listeners متكررة
function attachEventListeners() {
    // لا حاجة لربط الأحداث هنا، لأنها مربوطة مباشرة في HTML عبر onchange
    // هذه الدالة يمكن توسعتها لاحقاً لإضافة أحداث أخرى
}

// 🆕 دالة جديدة لمعالجة التغييرات المالية (تُستدعى من HTML)

function handleFinancialChange(field, value) {
    // منع القيم السالبة
    const numValue = Math.max(0, parseFloat(value) || 0);
    
    // تحديث الحالة مباشرة
    appState.financials[field] = numValue;
    
    // حساب صافي التركة
    appState.financials.netEstate = Math.max(
        0,
        appState.financials.estateValue - 
        appState.financials.debtsValue - 
        appState.financials.bequestValue
    );
    
    // ✅ تحديث عرض صافي التركة فقط (بدون إعادة رسم الصفحة كاملة)
    updateNetEstateDisplay();
}

// ✅ دالة محدّثة تحافظ على التركيز في الحقل
function updateNetEstateDisplay() {
    const netValueElement = document.querySelector('.net-value');
    if (netValueElement) {
        netValueElement.textContent = appState.financials.netEstate.toLocaleString('ar-EG') + ' جنيه';
    }
    
    // ✅ حفظ التركيز في الحقل النشط
    const activeElement = document.activeElement;
    if (activeElement && activeElement.tagName === 'INPUT') {
        // التركيز محفوظ تلقائياً لأننا لم نعد رسم الصفحة
    }
}
/**
 * معالجة تبديل اختيار وارث
 */
function handleHeirToggle(heirId, isChecked) {
    updateHeirSelection(heirId, 'checked', isChecked);
    
    // تحديث مظهر البطاقة
    const card = document.querySelector(`.heir-card[data-id="${heirId}"]`);
    if (card) {
        card.classList.toggle('selected', isChecked);
    }
}

/**
 * معالجة تغيير عدد الوارث
 */
function handleHeirCount(heirId, count) {
    updateHeirSelection(heirId, 'count', parseInt(count) || 1);
}

/**
 * جمع بيانات الورثة للمحرك
 */
function gatherHeirsForEngine() {
    const heirsInput = [];
    const allHeirs = [
        ...(appState.heirsData?.furoodHeirs || []),
        ...(appState.heirsData?.asabaHeirs || []),
        ...(appState.heirsData?.arhamHeirs || []),
        ...(appState.heirsData?.specialHeirs || [])
    ];
    
    for (const [heirId, state] of Object.entries(appState.selectedHeirs)) {
        if (state && state.checked) {
            const heirDef = allHeirs.find(h => h.id === heirId);
            if (heirDef) {
                heirsInput.push({
                    key: heirDef.key,
                    label: heirDef.label,
                    count: state.count || 1,
                    gender: heirDef.gender
                });
            }
        }
    }
    
    return heirsInput;
}

/**
 * حساب الميراث والانتقال للنتيجة
 */
function calculateAndShowResults() {
    const heirsInput = gatherHeirsForEngine();
    
    if (heirsInput.length === 0) {
        showToast('لم يتم اختيار أي وارث', 'error');
        return;
    }
    
    if (appState.financials.netEstate <= 0) {
        showToast('صافي التركة يجب أن يكون أكبر من صفر', 'error');
        return;
    }
    
    appState.calculationResult = calculateMirath(heirsInput, appState.financials.netEstate);
    goToStep(6);
}


/**
 * حفظ القضية الحالية في قاعدة البيانات
 */
async function saveCurrentCase() {
    try {
        // 🛡️ تحويل بيانات الحساب إلى كائن نظيف قابل للتسلسل
        const safeResult = appState.calculationResult ? {
            status: appState.calculationResult.status,
            totalDist: appState.calculationResult.totalDist,
            isAwl: appState.calculationResult.isAwl,
            isRadd: appState.calculationResult.isRadd,
            rows: appState.calculationResult.rows || []
        } : null;
        
        const payload = {
            title: `قضية ${new Date().toLocaleString('ar-EG')}`,
            description: 'قضية محفوظة من محاكي المواريث',
            estate_value: appState.financials.estateValue,
            debts_value: appState.financials.debtsValue,
            net_estate: appState.financials.netEstate,
            heirs_data: appState.selectedHeirs,
            calculation_result: safeResult,
            case_status: 'active'
        };
        
        const response = await fetch('/api/cases', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.message || `HTTP ${response.status}`);
        }
        
        showToast(`✅ تم حفظ القضية بنجاح (رقم ${result.case_id})`, 'success');
    } catch (error) {
        console.error('❌ خطأ في حفظ القضية:', error);
        showToast(`فشل الحفظ: ${error.message}`, 'error');
    }
}