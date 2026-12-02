# Backend

مشروع Django مهيأ للاتصال بـ PostgreSQL. نماذج تطبيق `licenses` وترحيلاتها موجودة، وبيانات الحدود الإدارية تُحمّل بأمر seed مستقل.

## الإعداد المحلي

من داخل مجلد `backend`:

```powershell
python -m venv myenv
.\myenv\Scripts\python.exe -m pip install -r requirements.txt
```

لا يحتاج المشروع إلى ملف `.env`. اسم قاعدة البيانات الافتراضي هو `Seasonal_license`، والمستخدم الافتراضي `postgres`، والعنوان `127.0.0.1`، والمنفذ `5432`. إذا اختلفت هذه القيم، اضبط متغيرات النظام `POSTGRES_DB` و`POSTGRES_USER` و`POSTGRES_HOST` و`POSTGRES_PORT`. يمكن ضبط `DJANGO_SECRET_KEY` و`DJANGO_DEBUG` و`DJANGO_ALLOWED_HOSTS` بالطريقة نفسها عند النشر.

خادم PostgreSQL المحلي يطلب كلمة مرور. في نافذة PowerShell التي ستشغّل منها Django، أدخلها دون حفظها في ملف أو كتابتها في سجل الأوامر:

```powershell
$pgCredential = Get-Credential -UserName postgres -Message 'PostgreSQL password'
$env:POSTGRES_PASSWORD = $pgCredential.GetNetworkCredential().Password
```

إذا كان اسم المستخدم مختلفًا، استبدل `postgres` في الأمر واضبط `POSTGRES_USER` أيضًا.

للتحقق من الإعدادات:

```powershell
.\myenv\Scripts\python.exe manage.py check
.\myenv\Scripts\python.exe manage.py runserver
```

بعد إدخال بيانات الاتصال، يمكن اختبار الاتصال دون إنشاء جداول:

```powershell
.\myenv\Scripts\python.exe manage.py shell -c "from django.db import connection; connection.ensure_connection(); print('PostgreSQL connected')"
```

## الترحيلات وبيانات الحدود الإدارية

بعد ضبط الاتصال بقاعدة البيانات، طبّق الترحيلات ثم حمّل البلديات والأحياء:

```powershell
.\myenv\Scripts\python.exe manage.py migrate
.\myenv\Scripts\python.exe manage.py seed_admin_areas
```

يقرأ أمر seed الملف `licenses/data/damascus_admin_areas.geojson`، ويضيف أو يحدّث 16 بلدية و98 حيًا. يمكن إعادة تشغيله دون تكرار السجلات. عند تعديل النماذج مستقبلًا، شغّل `makemigrations licenses` قبل `migrate`.
