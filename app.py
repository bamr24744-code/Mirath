# ============================================
# Egyptian Inheritance Simulator - Flask API Server
# Academic Project - Pure SPA Architecture
# ============================================

from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
import json
import os
from database import init_db, save_case, get_all_cases, get_case_by_id

# ============================================
# 1. إعداد التطبيق (App Configuration)
# ============================================
app = Flask(__name__, static_folder='static')
CORS(app)

# مسار ملف بيانات الورثة
HEIRS_DATA_PATH = os.path.join('data', 'heirs.json')
SAMPLE_CASES_PATH = os.path.join('data', 'sample_cases.json')

# ============================================
# 2. ✅ تهيئة قاعدة البيانات عند استيراد التطبيق
# ============================================
# هذا يضمن تهيئة DB في جميع طرق التشغيل:
# - python app.py
# - flask run
# - gunicorn app:app
# - أي خادم WSGI آخر

def initialize_database():
    """تهيئة قاعدة البيانات - تُستدعى عند استيراد التطبيق"""
    try:
        init_db()
        print("✅ تم التحقق من قاعدة البيانات وتحميل العينات")
    except Exception as e:
        print(f"❌ خطأ في تهيئة قاعدة البيانات: {e}")
        print("⚠️ التطبيق سيستمر، لكن عمليات قاعدة البيانات قد تفشل")

# ✅ استدعاء التهيئة عند استيراد الملف (يعمل مع جميع طرق التشغيل)
initialize_database()

# ============================================
# 3. Routes: تقديم ملفات الواجهة الأمامية
# ============================================
@app.route('/')
def serve_frontend():
    """تقديم ملف index.html الرئيسي"""
    return send_from_directory('.', 'index.html')

@app.route('/static/<path:filename>')
def serve_static(filename):
    """تقديم ملفات CSS و JS والأيقونات"""
    return send_from_directory('static', filename)
# ============================================
# 4. Routes: API لجلب بيانات الورثة
# ============================================
@app.route('/api/heirs', methods=['GET'])
def get_heirs():
    """
    GET /api/heirs
    يجلب جميع بيانات الورثة من ملف heirs.json
    """
    try:
        with open(HEIRS_DATA_PATH, 'r', encoding='utf-8') as f:
            data = json.load(f)
        return jsonify({
            "status": "success",
            "data": data
        })
    except FileNotFoundError:
        return jsonify({
            "status": "error",
            "message": "ملف heirs.json غير موجود"
        }), 404
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

# ============================================
# 5. Routes: API للقضايا التجريبية
# ============================================
@app.route('/api/sample-cases', methods=['GET'])
def get_sample_cases():
    """
    GET /api/sample-cases
    يجلب القضايا التجريبية الجاهزة
    """
    try:
        with open(SAMPLE_CASES_PATH, 'r', encoding='utf-8') as f:
            data = json.load(f)
        return jsonify({
            "status": "success",
            "data": data
        })
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500
# ============================================
# 6. Routes: API لحفظ القضايا في قاعدة البيانات
# ============================================

@app.route('/api/cases', methods=['POST'])
def create_case():
    """
    POST /api/cases
    يحفظ قضية جديدة في قاعدة البيانات
    """
    try:
        data = request.json
        
        # 🛡️ التحقق من وجود البيانات الأساسية
        if not data:
            return jsonify({
                "status": "error",
                "message": "لم يتم إرسال أي بيانات"
            }), 400
        
        # 🛡️ الحقول المطلوبة (مع القيم الافتراضية)
        title = data.get('title', 'قضية بدون عنوان')
        description = data.get('description', '')
        estate_value = data.get('estate_value', 0)
        debts_value = data.get('debts_value', 0)
        net_estate = data.get('net_estate', estate_value - debts_value)
        heirs_data = data.get('heirs_data', {})
        calculation_result = data.get('calculation_result', {})
        case_status = data.get('case_status', 'active')
        
        # 🛡️ التحقق من صحة القيم الرقمية
        if not isinstance(estate_value, (int, float)) or estate_value < 0:
            return jsonify({
                "status": "error",
                "message": "قيمة التركة يجب أن تكون رقماً موجباً"
            }), 400
        
        # 🛡️ بناء كائن القضية
        case_data = {
            'title': title,
            'description': description,
            'estate_value': estate_value,
            'debts_value': debts_value,
            'net_estate': net_estate,
            'heirs_data': heirs_data,
            'calculation_result': calculation_result,
            'case_status': case_status
        }
        
        # حفظ القضية
        case_id = save_case(case_data)
        
        return jsonify({
            "status": "success",
            "message": "تم حفظ القضية بنجاح",
            "case_id": case_id
        }), 201
        
    except Exception as e:
        print(f"❌ خطأ في حفظ القضية: {e}")
        return jsonify({
            "status": "error",
            "message": f"خطأ في الخادم: {str(e)}"
        }), 500


@app.route('/api/cases', methods=['GET'])
def list_cases():
    """
    GET /api/cases
    يجلب قائمة بجميع القضايا المحفوظة
    """
    try:
        cases = get_all_cases()
        return jsonify({
            "status": "success",
            "data": cases
        })
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

@app.route('/api/cases/<int:case_id>', methods=['GET'])
def get_single_case(case_id):
    """
    GET /api/cases/<id>
    يجلب قضية واحدة بالتفصيل
    """
    try:
        case = get_case_by_id(case_id)
        if case:
            return jsonify({
                "status": "success",
                "data": case
            })
        else:
            return jsonify({
                "status": "error",
                "message": "القضية غير موجودة"
            }), 404
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

# ============================================
# 7. نقطة البداية (Entry Point)
# ============================================
if __name__ == '__main__':
    print("🚀 تشغيل خادم محاكي المواريث...")
    print("📍 الرابط: http://localhost:5000")
    print("📡 API endpoints:")
    print("   GET  /api/heirs          - جلب بيانات الورثة")
    print("   GET  /api/sample-cases   - جلب القضايا التجريبية")
    print("   GET  /api/cases          - قائمة القضايا المحفوظة")
    print("   POST /api/cases          - حفظ قضية جديدة")
    app.run(debug=True, port=5000)



# if __name__ == '__main__':
#     # تهيئة قاعدة البيانات قبل بدء التشغيل (بديل عن before_first_request)
#     if not os.path.exists('mirath.db'):
#         init_db()
#         print("✅ تم إنشاء قاعدة البيانات وتحميل القضايا التجريبية")
#     else:
#         print("✅ قاعدة البيانات موجودة مسبقاً")
    
#     print("🚀 تشغيل خادم محاكي المواريث...")
#     print("📍 الرابط: http://localhost:5000")
#     print("📡 API endpoints:")
#     print("   GET  /api/heirs          - جلب بيانات الورثة")
#     print("   GET  /api/sample-cases   - جلب القضايا التجريبية")
#     print("   GET  /api/cases          - قائمة القضايا المحفوظة")
#     print("   POST /api/cases          - حفظ قضية جديدة")
#     app.run(debug=True, port=5000)