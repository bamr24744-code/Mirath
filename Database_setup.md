mirath_simulator/
│
├── app.py                      # 🐍 خادم Flask كـ API فقط (لا يوجد render_template أبداً!)
├── database.py                 # إعداد قاعدة البيانات وإدراج القضايا التجريبية
├── mirath.db                   # ملف قاعدة بيانات SQLite
├── requirements.txt            # المكتبات المطلوبة (Flask)
│
├── index.html                  # 🌟 ملف HTML واحد فقط! (فارغ تماماً إلا من هيكل أساسي)
│
├── data/                       # 📂 بيانات ثابتة بصيغة JSON
│   ├── heirs.json              # جميع مصفوفات الورثة (فروض، عصبات، أرحام، خاص)
│   └── sample_cases.json       # قضايا جاهزة للتجربة السريعة
│
└── static/                     # 📂 واجهة المستخدم والمنطق (Frontend)
    ├── css/
    │   └── style.css           # التنسيقات الحديثة (Flexbox/Grid, ألوان, خطوط)
    └── js/
        ├── app.js              # نقطة الدخول: تهيئة التطبيق وربط الأحداث
        ├── state.js            # إدارة الحالة المركزية (Single Source of Truth)
        ├── engine.js           # المحرك الشرعي النقي (Pure Function: مدخلات -> مخرجات)
        └── ui.js               # محرك العرض: يبني الـ HTML باستخدام Template Literals (` `)