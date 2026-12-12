# 📚 Egyptian Inheritance Simulator - Architecture Documentation

## 🎯 نظرة عامة (Overview)

هذا المشروع هو محاكاة أكاديمية لحساب المواريث وفقاً للقانون المصري، مبني على معمارية حديثة تفصل بين الخادم والواجهة الأمامية (Decoupled SPA Architecture).

## 🏛️ المعمارية المستخدمة (Architecture Pattern)

### Single Page Application (SPA) مع Flask API
- **الخادم (Backend)**: Flask يعمل كـ REST API فقط
- **الواجهة الأمامية (Frontend)**: JavaScript نقي مع Template Literals
- **التواصل**: عبر JSON فقط (لا يوجد Server-Side Rendering)

## 📂 هيكل المشروع (Project Structure)



mirath_simulator/
├── app.py # Flask API Server
├── database.py # Database Layer
├── mirath.db # SQLite Database
├── requirements.txt # Python Dependencies
├── Architecture_Notes.md # This Documentation
│
├── data/ # Static Data (JSON)
│ ├── heirs.json # All heirs definitions
│ └── sample_cases.json # Test cases
│
└── static/ # Frontend Assets
├── css/
│ └── style.css
└── js/
├── app.js # Main entry point
├── state.js # State management
├── engine.js # Calculation logic
└── ui.js # DOM rendering





## New strudte
mirath_simulator/
├── app.py
├── database.py
├── requirements.txt
├── index.html
├── data/
│   ├── heirs.json
│   └── sample_cases.json
└── static/
    ├── css/
    │   └── style.css
    └── js/
        ├── state.js
        ├── engine.js
        ├── ui.js
        └── app.js


## خطوات التشغيل 

# 1. تثبيت المكتبات
pip install -r requirements.txt

# 2. تشغيل الخادم
python app.py

# 3. فتح المتصفح على
http://localhost:5000




## 🔑 المبادئ المطبقة (Applied Principles)

### 1. Separation of Concerns (SoC)
- **Data Layer**: `heirs.json` + `sample_cases.json`
- **Logic Layer**: `engine.js` (Pure Functions)
- **State Layer**: `state.js` (Single Source of Truth)
- **UI Layer**: `ui.js` (Template Literals)

### 2. Single Source of Truth
- كل البيانات مخزنة في `appState` object
- لا قراءة من DOM مباشرة
- تحديث البيانات → إعادة رسم الواجهة تلقائياً

### 3. Pure Functions
- دالة `calculateMirath()` لا تتعامل مع DOM
- تأخذ مدخلات → تعيد مخرجات فقط
- سهلة الاختبار والصيانة

### 4. RESTful API
- `GET /api/heirs` - جلب بيانات الورثة
- `GET /api/cases` - قائمة القضايا
- `POST /api/cases` - حفظ قضية جديدة
- `GET /api/cases/:id` - قضية واحدة

## 🧮 منطق الحساب الشرعي (Inheritance Logic)

### الطبقات الشرعية:
1. **أصحاب الفروض (Furood)**: أنصبة مقدرة (1/2, 1/4, 1/8, 2/3, 1/3, 1/6)
2. **العصبات (Asaba)**: يأخذون الباقي بعد الفروض
3. **ذوي الأرحام (Arham)**: يرثون عند عدم وجود أصحاب فروض أو عصبات

### قواعد الحجب (Blocking Rules):
- كل وارث له `blockedBy` array
- يتم التحقق قبل الحساب

### أولوية العصبة (Asaba Priority):
- `asabaPriority` من 1 إلى 16
- يمنع تزاحم الأب والابن على الباقي

## 🚀 كيفية التشغيل (How to Run)

```bash
# 1. تثبيت المكتبات
pip install -r requirements.txt

# 2. تشغيل الخادم
python app.py

# 3. فتح المتصفح
http://localhost:5000



📊 قاعدة البيانات (Database Schema)
جدول cases:
id: معرّف فريد
title: عنوان القضية
estate_value: قيمة التركة
heirs_data: JSON بالورثة المختارين
calculation_result: JSON بنتيجة الحساب
created_at: تاريخ الإنشاء
جدول audit_log:
لتتبع جميع العمليات (CREATE, UPDATE, DELETE)
🎓 الأهداف التعليمية (Learning Objectives)
فهم معمارية SPA الحديثة
تطبيق مبدأ SoC في المشاريع الواقعية
استخدام Template Literals بدلاً من Jinja2
بناء REST API بسيط مع Flask
إدارة الحالة المركزية في JavaScript
📝 ملاحظات المطور (Developer Notes)
المشروع مبني على نفس نمط "Egyptian Paternity Case Simulator"
يستخدم fetch() لتحميل البيانات من JSON
يطبق مبدأ "فصل البيانات عن العرض"
جاهز للتوسع بإضافة ميزات جديدة
المؤلف: مشروع أكاديمي - CS50x Final Project
التاريخ: 2026-12-11
الإصدار: 1.0