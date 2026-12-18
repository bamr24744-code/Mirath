# ============================================
# Egyptian Inheritance Simulator - Database Layer
# ============================================

import sqlite3
import json
import os
from datetime import datetime

DATABASE_PATH = 'mirath.db'
SAMPLE_CASES_PATH = os.path.join('data', 'sample_cases.json')

# ============================================
# 1. دالة الاتصال بقاعدة البيانات
# ============================================
def get_db_connection():
    """إنشاء اتصال بقاعدة البيانات مع دعم اللغة العربية"""
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row  # السماح بالوصول بالأسماء
    conn.execute("PRAGMA foreign_keys = ON")  # تفعيل العلاقات
    return conn

# ============================================
# 2. تهيئة قاعدة البيانات
# ============================================
def init_db():
    """إنشاء الجداول وتحميل القضايا التجريبية"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # جدول القضايا المحفوظة
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS cases (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            estate_value REAL NOT NULL,
            debts_value REAL DEFAULT 0,
            net_estate REAL NOT NULL,
            heirs_data TEXT NOT NULL,
            calculation_result TEXT NOT NULL,
            case_status TEXT DEFAULT 'active',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # جدول سجل العمليات (للتدقيق)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS audit_log (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            case_id INTEGER,
            action TEXT NOT NULL,
            details TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE CASCADE
        )
    ''')
    
    conn.commit()
    
    # تحميل القضايا التجريبية إذا كانت قاعدة البيانات جديدة
    load_sample_cases(cursor)
    
    conn.close()
    print("✅ تم تهيئة قاعدة البيانات بنجاح")

# ============================================
# 3. تحميل القضايا التجريبية من JSON
# ============================================
# ❌ الكود الحالي (ينقصه commit)
# ✅ الكود المصحح
def load_sample_cases(cursor, conn):
    """تحميل القضايا التجريبية من ملف sample_cases.json"""
    if not os.path.exists(SAMPLE_CASES_PATH):
        print("⚠️ ملف sample_cases.json غير موجود - تم التخطي")
        return 0
    
    try:
        with open(SAMPLE_CASES_PATH, 'r', encoding='utf-8') as f:
            data = json.load(f)
            sample_cases = data.get('cases', []) if isinstance(data, dict) else data
        
        # منع الإدراج المكرر: احذف العينات القديمة أولاً
        cursor.execute("DELETE FROM cases WHERE case_status = 'sample'")
        
        # ✅ إدراج العينات الجديدة
        for case in sample_cases:
            cursor.execute('''
                INSERT INTO cases 
                (title, description, estate_value, debts_value, net_estate, 
                 heirs_data, calculation_result, case_status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                case['title'],
                case.get('description', ''),
                case['estate_value'],
                case.get('debts_value', 0),
                case['net_estate'],
                json.dumps(case['heirs_data'], ensure_ascii=False),
                json.dumps(case['calculation_result'], ensure_ascii=False),
                case.get('case_status', 'sample')
            ))
        
        # ✅ commit هنا - هذا هو الإصلاح الجوهري
        conn.commit()
        
        # ✅ التحقق من العدد الفعلي المحفوظ
        cursor.execute("SELECT COUNT(*) FROM cases WHERE case_status = 'sample'")
        actual_count = cursor.fetchone()[0]
        print(f"✅ تم تحميل {actual_count} قضية تجريبية (من {len(sample_cases)} في الملف)")
        
        return actual_count
    except Exception as e:
        print(f"❌ خطأ في تحميل القضايا التجريبية: {e}")
        conn.rollback()  # ✅ التراجع عند الخطأ
        return 0
# ============================================
# 4. دوال CRUD للقضايا
# ============================================
def save_case(case_data):
    """حفظ قضية جديدة في قاعدة البيانات"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute('''
            INSERT INTO cases 
            (title, description, estate_value, debts_value, net_estate, 
             heirs_data, calculation_result, case_status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            case_data['title'],
            case_data.get('description', ''),
            case_data['estate_value'],
            case_data.get('debts_value', 0),
            case_data['net_estate'],
            json.dumps(case_data['heirs_data'], ensure_ascii=False),
            json.dumps(case_data['calculation_result'], ensure_ascii=False),
            case_data.get('case_status', 'active')
        ))
        
        case_id = cursor.lastrowid
        
        # تسجيل العملية في سجل التدقيق
        cursor.execute('''
            INSERT INTO audit_log (case_id, action, details)
            VALUES (?, ?, ?)
        ''', (case_id, 'CREATE', f"تم إنشاء قضية: {case_data['title']}"))
        
        conn.commit()
        return case_id
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        conn.close()

def get_all_cases():
    """جلب قائمة بجميع القضايا"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('''
        SELECT id, title, description, estate_value, net_estate, 
               case_status, created_at
        FROM cases
        ORDER BY created_at DESC
    ''')
    
    cases = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return cases

def get_case_by_id(case_id):
    """جلب قضية واحدة بالتفصيل"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM cases WHERE id = ?', (case_id,))
    row = cursor.fetchone()
    
    if row:
        case = dict(row)
        # تحويل JSON strings إلى objects
        case['heirs_data'] = json.loads(case['heirs_data'])
        case['calculation_result'] = json.loads(case['calculation_result'])
        conn.close()
        return case
    
    conn.close()
    return None

def update_case(case_id, case_data):
    """تحديث قضية موجودة"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute('''
            UPDATE cases
            SET title = ?, description = ?, estate_value = ?, 
                debts_value = ?, net_estate = ?, heirs_data = ?, 
                calculation_result = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ''', (
            case_data['title'],
            case_data.get('description', ''),
            case_data['estate_value'],
            case_data.get('debts_value', 0),
            case_data['net_estate'],
            json.dumps(case_data['heirs_data'], ensure_ascii=False),
            json.dumps(case_data['calculation_result'], ensure_ascii=False),
            case_id
        ))
        
        cursor.execute('''
            INSERT INTO audit_log (case_id, action, details)
            VALUES (?, ?, ?)
        ''', (case_id, 'UPDATE', f"تم تحديث القضية رقم {case_id}"))
        
        conn.commit()
        return True
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        conn.close()

def delete_case(case_id):
    """حذف قضية"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute('DELETE FROM cases WHERE id = ?', (case_id,))
        conn.commit()
        return True
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        conn.close()