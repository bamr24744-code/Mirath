// ============================================
// Inheritance Calculation Engine - Pure Functions
// ============================================

/**
 * دالة حساب الميراث الرئيسية (Pure Function)
 * @param {Array} heirsInput - مصفوفة الورثة المختارين
 * @param {number} totalEstate - قيمة التركة الصافية
 * @returns {Object} نتيجة الحساب المفصلة
 */

// ============================================
// في بداية دالة calculateMirath() - بعد التحقق من المدخلات
// ============================================

/**
 * التحقق من التناقضات الشرعية (Mutually Exclusive Heirs)
 * @param {Array} heirsInput - مصفوفة الورثة المختارين
 * @returns {Object|null} رسالة الخطأ إذا وجد تناقض، أو null إذا كان كل شيء سليم
 */
function validateHeirsConsistency(heirsInput) {
    const keys = heirsInput.map(h => h.key);
    
    // 1️⃣ الزوج والزوجة لا يجتمعان أبداً
    if (keys.includes('husband') && keys.includes('wife')) {
        return {
            error: true,
            message: 'تناقض شرعي: لا يمكن أن يجتمع الزوج والزوجة في مسألة واحدة. المتوفى إما رجل (له زوجة) أو امرأة (لها زوج).',
            conflicting: ['husband', 'wife']
        };
    }
    
    // 2️⃣ الأب والجد لا يجتمعان (الجد محجوب بالأب)
    if (keys.includes('father') && keys.includes('grandfather')) {
        return {
            error: true,
            message: 'تناقض شرعي: الجد محجوب بالأب. لا يمكن اختيارهما معاً.',
            conflicting: ['father', 'grandfather']
        };
    }
    
    // 3️⃣ الأم والجدة لا تجتمعان (الجدة محجوبة بالأم)
    if (keys.includes('mother') && keys.includes('grandmother')) {
        return {
            error: true,
            message: 'تناقض شرعي: الجدة محجوبة بالأم. لا يمكن اختيارهما معاً.',
            conflicting: ['mother', 'grandmother']
        };
    }
    
    // 4️⃣ الأخ الشقيق والأخ لأب (الأخ لأب محجوب بالأخ الشقيق)
    if (keys.includes('brotherFull') && keys.includes('brotherConsanguine')) {
        return {
            error: true,
            message: 'تناقض شرعي: الأخ لأب محجوب بالأخ الشقيق.',
            conflicting: ['brotherFull', 'brotherConsanguine']
        };
    }
    
    // 5️⃣ الابن وابن الابن (ابن الابن محجوب بالابن)
    if (keys.includes('son') && keys.includes('sonOfSon')) {
        return {
            error: true,
            message: 'تناقض شرعي: ابن الابن محجوب بالابن.',
            conflicting: ['son', 'sonOfSon']
        };
    }
    
    return null; // لا توجد تناقضات
}

function calculateMirath(heirsInput, totalEstate) {
    // 1️⃣ التحقق من المدخلات (موجود مسبقاً)
    if (!heirsInput || heirsInput.length === 0 || totalEstate <= 0) {
        return {
            status: 'لا توجد بيانات كافية للحساب',
            rows: [],
            totalDist: 0,
            error: true
        };
    }

    // 🆕 1.5️⃣ التحقق من التناقضات الشرعية
    const validationError = validateHeirsConsistency(heirsInput);
    if (validationError) {
        return {
            status: 'خطأ في الاختيار',
            rows: [],
            totalDist: 0,
            error: true,
            errorMessage: validationError.message,
            conflicting: validationError.conflicting
        };
    }

    // 2️⃣ دوال مساعدة
    const has = (key) => heirsInput.some(h => h.key === key && h.count > 0);
    const getCount = (key) => {
        const heir = heirsInput.find(h => h.key === key);
        return heir ? heir.count : 0;
    };

    // 3️⃣ متغيرات أساسية
    const hasFather = has('father');
    const hasMother = has('mother');
    const hasSpouse = has('husband') || has('wife');
    const hasSon = has('son');
    const hasDaughter = has('daughter');
    const hasDirectChild = hasSon || hasDaughter;
    const hasGrandfather = has('grandfather');

    // 4️⃣ تهيئة مصفوفة الورثة مع خصائص إضافية
    const heirs = heirsInput.map(h => ({
        ...h,
        count: h.count || 1,
        tier: null,        // طبقة الميراث (fixed, asaba, blocked, distant)
        fraction: 0,       // الكسر الشرعي
        points: 0,         // نقاط العصبة
        note: ""           // ملاحظة توضيحية
    }));

    // 5️⃣ تعيين الطبقات الشرعية (Switch Statement)
    heirs.forEach(h => {
        switch(h.key) {
            // ===== الزوج =====
            case 'husband':
                h.tier = 'fixed';
                h.fraction = hasDirectChild ? 1/4 : 1/2;
                h.note = hasDirectChild ? 'الربع' : 'النصف';
                break;

            // ===== الزوجة =====
            case 'wife':
                h.tier = 'fixed';
                h.fraction = hasDirectChild ? 1/8 : 1/4;
                h.note = hasDirectChild ? 'الثمن' : 'الربع';
                break;

            // ===== الابن =====
            case 'son':
                h.tier = 'asaba';
                h.points = 2;
                h.note = 'عصبة بالنفس';
                break;

            // ===== البنت =====
            case 'daughter':
                if (hasSon) {
                    h.tier = 'asaba';
                    h.points = 1;
                    h.note = 'عصبة بالغير مع الابن';
                } else {
                    h.tier = 'fixed';
                    h.fraction = getCount('daughter') === 1 ? 1/2 : 2/3;
                    h.note = getCount('daughter') === 1 ? 'النصف' : 'الثلثين';
                }
                break;

            // ===== الأب =====
            case 'father':
                if (hasDirectChild) {
                    h.tier = 'fixed_asaba';
                    h.fraction = 1/6;
                    h.points = 1;
                    h.note = 'سدس فرض + عصبة';
                } else {
                    h.tier = 'asaba';
                    h.points = 1;
                    h.note = 'عصبة بالنفس';
                }
                break;

            // ===== الأم =====
            case 'mother':
                if (hasDirectChild) {
                    h.tier = 'fixed';
                    h.fraction = 1/6;
                    h.note = 'السدس';
                } else if (hasSpouse && hasFather) {
                    // حالة ثلث الباقي (الأمورية)
                    let spouseFrac = has('husband') ? (hasDirectChild ? 1/4 : 1/2) : (hasDirectChild ? 1/8 : 1/4);
                    h.tier = 'fixed';
                    h.fraction = (1/3) * (1 - spouseFrac);
                    h.note = 'ثلث الباقي';
                } else {
                    h.tier = 'fixed';
                    h.fraction = 1/3;
                    h.note = 'الثلث';
                }
                break;

            // ===== الجد =====
            case 'grandfather':
                if (hasFather) {
                    h.tier = 'blocked';
                    h.note = 'محجوب بالأب';
                } else if (hasDirectChild) {
                    h.tier = 'fixed';
                    h.fraction = 1/6;
                    h.note = 'السدس (جد)';
                } else {
                    h.tier = 'asaba';
                    h.points = 1;
                    h.note = 'عصبة (جد)';
                }
                break;

            // ===== الجدة =====
            case 'grandmother':
                if (hasMother) {
                    h.tier = 'blocked';
                    h.note = 'محجوبة بالأم';
                } else {
                    h.tier = 'fixed';
                    h.fraction = 1/6;
                    h.note = 'السدس';
                }
                break;

            // ===== ابن الابن =====
            case 'sonOfSon':
                if (hasSon) {
                    h.tier = 'blocked';
                    h.note = 'محجوب بالابن';
                } else if (hasDirectChild) {
                    h.tier = 'blocked';
                    h.note = 'محجوب بالبنت (في هذه الحالة)';
                } else {
                    h.tier = 'asaba';
                    h.points = 2;
                    h.note = 'عصبة بالنفس';
                }
                break;

            // ===== بنت الابن =====
            case 'daughterOfSon':
                if (hasSon) {
                    h.tier = 'blocked';
                    h.note = 'محجوبة بالابن';
                } else if (hasDaughter && !hasSon) {
                    h.tier = 'fixed';
                    h.fraction = 1/6;
                    h.note = 'تكملة للثلثين';
                } else if (has('sonOfSon')) {
                    h.tier = 'asaba';
                    h.points = 1;
                    h.note = 'عصبة بالغير مع ابن الابن';
                } else if (hasDirectChild) {
                    h.tier = 'blocked';
                    h.note = 'محجوبة بالفرع الأقرب';
                } else {
                    h.tier = 'fixed';
                    h.fraction = getCount('daughterOfSon') === 1 ? 1/2 : 2/3;
                    h.note = getCount('daughterOfSon') === 1 ? 'النصف' : 'الثلثين';
                }
                break;

            // ===== الأخ الشقيق =====
            case 'brotherFull':
                if (hasFather || hasDirectChild || hasGrandfather) {
                    h.tier = 'blocked';
                    h.note = 'محجوب';
                } else {
                    h.tier = 'asaba';
                    h.points = 2;
                    h.note = 'عصبة بالنفس';
                }
                break;

            // ===== الأخت الشقيقة =====
            case 'sisterFull':
                if (hasFather || hasDirectChild || hasGrandfather) {
                    h.tier = 'blocked';
                    h.note = 'محجوبة';
                } else if (has('brotherFull')) {
                    h.tier = 'asaba';
                    h.points = 1;
                    h.note = 'عصبة بالغير مع الأخ الشقيق';
                } else {
                    h.tier = 'fixed';
                    h.fraction = getCount('sisterFull') === 1 ? 1/2 : 2/3;
                    h.note = getCount('sisterFull') === 1 ? 'النصف' : 'الثلثين';
                }
                break;

            // ===== الأخ لأب =====
            case 'brotherConsanguine':
                if (hasFather || hasDirectChild || hasGrandfather || has('brotherFull')) {
                    h.tier = 'blocked';
                    h.note = 'محجوب';
                } else {
                    h.tier = 'asaba';
                    h.points = 2;
                    h.note = 'عصبة بالنفس';
                }
                break;

            // ===== الأخت لأب =====
            case 'sisterConsanguine':
                if (hasFather || hasDirectChild || hasGrandfather || has('brotherFull') || has('sisterFull')) {
                    h.tier = 'blocked';
                    h.note = 'محجوبة';
                } else if (has('brotherConsanguine')) {
                    h.tier = 'asaba';
                    h.points = 1;
                    h.note = 'عصبة بالغير مع الأخ لأب';
                } else {
                    h.tier = 'fixed';
                    h.fraction = getCount('sisterConsanguine') === 1 ? 1/2 : 2/3;
                    h.note = getCount('sisterConsanguine') === 1 ? 'النصف' : 'الثلثين';
                }
                break;

            // ===== الأخ/الأخت لأم =====
            case 'brotherUterine':
            case 'sisterUterine':
                if (hasFather || hasDirectChild || hasGrandfather) {
                    h.tier = 'blocked';
                    h.note = 'محجوب';
                } else {
                    h.tier = 'fixed';
                    const uterineCount = getCount('brotherUterine') + getCount('sisterUterine');
                    h.fraction = uterineCount === 1 ? 1/6 : 1/3;
                    h.note = uterineCount === 1 ? 'السدس' : 'الثلث';
                }
                break;

            // ===== ذوي الأرحام (مثال مختصر) =====
            case 'rSonDaughter':
            case 'rDaughterDaughter':
            case 'rMotherFather':
                // يُحجبون بوجود أي صاحب فرض أو عصبة
                const hasAnyFuroodOrAsaba = hasFather || hasMother || hasGrandfather || 
                                           hasDirectChild || has('brotherFull') || 
                                           has('brotherConsanguine');
                
                if (hasAnyFuroodOrAsaba) {
                    h.tier = 'blocked';
                    h.note = 'محجوب بوجود فرع أو أصل أو عصبة';
                } else {
                    h.tier = 'distant';
                    h.points = h.gender === 'male' ? 2 : 1;
                    h.note = 'ذي رحم';
                }
                break;

            // ===== الحالة الافتراضية =====
            default:
                h.tier = 'treasury';
                h.fraction = 1;
                h.note = 'بيت المال';
                break;
        }
    });

        // ==========================================
    // 6️⃣ حساب الفروض + العول
    // ==========================================
    // نجمع كل من له فرض ثابت (سواء كان فرضاً بحتاً أو فرضاً مع عصبة مثل الأب)
    const allFixedHeirs = heirs.filter(h => h.tier === 'fixed' || h.tier === 'fixed_asaba');
    let fixedSum = allFixedHeirs.reduce((sum, h) => sum + h.fraction, 0);
    let awlFactor = 1, isAwl = false;
    
    if (fixedSum > 1) {
        isAwl = true;
        awlFactor = 1 / fixedSum;
        fixedSum = 1; // بعد العول، مجموع الفروض يصبح 1
    }

    // ==========================================
    // 7️⃣ الباقي + الرد + العصبة
    // ==========================================
    let remainder = 1 - fixedSum;
    let isRadd = false;
    
    // قائمة العصبات تشمل من له عصبة بحتة ومن له فرض + عصبة
    const asabaList = heirs.filter(h => h.tier === 'asaba' || h.tier === 'fixed_asaba');

    if (remainder > 0.0001) {
        if (asabaList.length > 0) {
            // يوجد عصبة، سيأخذون الباقي (سيتم حسابهم في الخطوة 8)
        } else {
            // لا يوجد عصبة، نتجه للرد
            const raddTargetHeirs = allFixedHeirs.filter(h => 
                h.key !== 'husband' && h.key !== 'wife'
            );

            if (raddTargetHeirs.length > 0) {
                isRadd = true;
                const raddBase = raddTargetHeirs.reduce((sum, h) => sum + h.fraction, 0);
                const raddScale = (raddBase + remainder) / raddBase;
                raddTargetHeirs.forEach(h => h.fraction *= raddScale);
                remainder = 0;
            } else {
                // ذوي الأرحام
                const distantKinList = heirs.filter(h => h.tier === 'distant');
                if (distantKinList.length > 0) {
                    const distantPts = distantKinList.reduce((sum, h) => sum + (h.points * h.count), 0);
                    distantKinList.forEach(h => {
                        h.tier = 'distant_inherited';
                        h.fraction = (remainder * (h.points * h.count) / distantPts);
                    });
                    remainder = 0;
                }
            }
        }
    }

    // ==========================================
    // 8️⃣ بناء التقرير النهائي وحساب الأنصبة
    // ==========================================
    let tableRows = [];
    const base = hasSpouse || hasMother || hasFather ? 12 : 6;
    let status = isAwl ? `عول (الأصل ${base})` : (isRadd ? `رد` : `ثابت (الأصل ${base})`);

    let totalDist = 0;
    
    // حساب إجمالي نقاط العصبة مرة واحدة خارج الحلقة لتحسين الأداء والدقة
    const totalAsabaPts = asabaList.reduce((sum, x) => sum + (x.points * x.count), 0);

    heirs.forEach(h => {
        if (h.tier === 'blocked') {
            tableRows.push({
                name: h.label,
                count: h.count,
                status: 'محجوب',
                reason: h.note,
                amount: 0,
                pct: '0%'
            });
            return;
        }
        
        let pct = 0;
        
        if (h.tier === 'bequest') {
            pct = (bequestAmount / totalEstate) * 100;
            
        } else if (h.tier === 'fixed') {
            // أصحاب الفروض البحتة (مثل الزوجة، البنت المنفردة، إلخ)
            let finalFraction = isAwl ? (h.fraction * awlFactor) : h.fraction;
            // ملاحظة: إذا كان هناك رد، تم تعديل h.fraction بالفعل في الخطوة 7
            pct = finalFraction * 100;
            
        } else if (h.tier === 'fixed_asaba') {
            // ✅ التصحيح الجوهري: من له فرض + عصبة (مثل الأب، الجد)
            // 1. حساب جزء الفرض
            const f = (isAwl ? (h.fraction * awlFactor) : h.fraction) * 100;
            // 2. حساب جزء العصبة من الباقي
            const a = totalAsabaPts > 0 
                ? (remainder * (h.points * h.count) / totalAsabaPts) * 100 
                : 0;
            // 3. المجموع = الفرض + العصبة
            pct = f + a;
            
        } else if (h.tier === 'asaba' && asabaList.length > 0) {
            // العصبة البحتة
            const f = (isAwl ? (h.fraction * awlFactor) : h.fraction) * 100; // عادة 0 للعصبة البحتة
            const a = totalAsabaPts > 0 
                ? (remainder * (h.points * h.count) / totalAsabaPts) * 100 
                : 0;
            pct = f + a;
            
        } else if (h.tier === 'distant_inherited') {
            pct = h.fraction * 100;
        }

        const amt = Math.round(totalEstate * pct / 100);
        totalDist += amt;
        const label = h.count > 1 ? `${h.label} (${h.count})` : h.label;
        const displayStatus = h.tier === 'bequest' ? 'وصية واجبة' 
                           : (h.tier === 'distant_inherited' ? 'ذي رحم' : 'مستحق');
        
        tableRows.push({
            name: label,
            count: h.count,
            status: displayStatus,
            reason: h.note,
            amount: amt,
            pct: pct.toFixed(2) + '%'
        });
    });

    return {
        status: status,
        rows: tableRows,
        totalDist: totalDist,
        isAwl: isAwl,
        isRadd: isRadd
    };
}