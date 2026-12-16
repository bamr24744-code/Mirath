// ============================================
// State Management - Single Source of Truth
// ============================================

const appState = {
    // 1. بيانات التطبيق الأساسية
    heirsData: null,           // ستُملأ من API (/api/heirs)
    sampleCases: [],           // القضايا التجريبية
    
    // 2. حالة التنقل بين الخطوات
    currentStep: 1,            // الخطوة الحالية (1-6)
    totalSteps: 6,             // إجمالي الخطوات
    
    // 3. البيانات المالية
    financials: {
        estateValue: 0,        // قيمة التركة الإجمالية
        debtsValue: 0,         // الديون
        bequestValue: 0,       // الوصية (إن وجدت)
        netEstate: 0           // صافي التركة (بعد خصم الديون والوصية)
    },
    
    // 4. الورثة المختارون (مصدر الحقيقة الوحيد)
    selectedHeirs: {
        // مثال: { 'husband': { checked: true, count: 1 } }
    },
    
    // 5. نتيجة الحساب
    calculationResult: null,   // ستُملأ بعد الضغط على "احسب"
    
    // 6. حالة الواجهة
    isLoading: false,          // حالة التحميل
    errorMessage: null,        // رسائل الخطأ
    activeTab: 'furood'        // التبويب النشط في خطوة اختيار الورثة
};

// ============================================
// دوال تحديث الحالة (State Mutations)
// ============================================

/**
 * تحديث بيانات وارث معين
 * @param {string} heirId - معرّف الوارث
 * @param {string} field - الحقل المراد تحديثه ('checked' أو 'count')
 * @param {any} value - القيمة الجديدة
 */
function updateHeirSelection(heirId, field, value) {
    if (!appState.selectedHeirs[heirId]) {
        appState.selectedHeirs[heirId] = { checked: false, count: 1 };
    }
    appState.selectedHeirs[heirId][field] = value;
    
    // إعادة رسم الواجهة بعد أي تغيير
    renderCurrentStep();
}

/**
 * تحديث البيانات المالية
 */
function updateFinancials(field, value) {
    appState.financials[field] = parseFloat(value) || 0;
    
    // حساب صافي التركة تلقائياً
    appState.financials.netEstate = Math.max(
        0,
        appState.financials.estateValue - 
        appState.financials.debtsValue - 
        appState.financials.bequestValue
    );
    
    renderCurrentStep();
}

/**
 * الانتقال للخطوة التالية
 */
function goToNextStep() {
    if (appState.currentStep < appState.totalSteps) {
        appState.currentStep++;
        renderCurrentStep();
    }
}

/**
 * العودة للخطوة السابقة
 */
function goToPreviousStep() {
    if (appState.currentStep > 1) {
        appState.currentStep--;
        renderCurrentStep();
    }
}

/**
 * الانتقال لخطوة محددة
 */
function goToStep(stepNumber) {
    if (stepNumber >= 1 && stepNumber <= appState.totalSteps) {
        appState.currentStep = stepNumber;
        renderCurrentStep();
    }
}

/**
 * إعادة تعيين كل البيانات
 */
function resetAll() {
    appState.currentStep = 1;
    appState.financials = {
        estateValue: 0,
        debtsValue: 0,
        bequestValue: 0,
        netEstate: 0
    };
    appState.selectedHeirs = {};
    appState.calculationResult = null;
    appState.errorMessage = null;
    
    renderCurrentStep();
}

/**
 * تحميل قضية تجريبية
 */
// ✅ الكود الجديد
function loadSampleCase(caseId) {
    const sampleCase = appState.sampleCases.find(c => c.id === caseId);
    if (!sampleCase) return;
    
    // تحميل البيانات المالية
    appState.financials.estateValue = sampleCase.estate_value;
    appState.financials.debtsValue = sampleCase.debts_value || 0;
    appState.financials.bequestValue = 0;
    appState.financials.netEstate = sampleCase.net_estate;
    
    // تحميل الورثة المختارين
    appState.selectedHeirs = { ...sampleCase.heirs_data };
    
    // ✅ حساب الميراث فوراً قبل الانتقال للنتيجة
    const heirsInput = gatherHeirsForEngine();
    if (heirsInput.length > 0 && appState.financials.netEstate > 0) {
        appState.calculationResult = calculateMirath(heirsInput, appState.financials.netEstate);
    }
    
    // الانتقال للخطوة الأخيرة (النتيجة)
    appState.currentStep = appState.totalSteps;
    renderCurrentStep();
}