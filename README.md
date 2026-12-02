# Seasonal_license

## تهيئة الحدود الإدارية

من مجلد المشروع، بعد ضبط اتصال PostgreSQL، شغّل:

```powershell
cd backend

python -m venv myenv

.\myenv\Scripts\Activate.ps1

pip install -r requirements.txt

python manage.py migrate

python manage.py seed_admin_areas
python manage.py seed_categories
python manage.py seed_license_types
python manage.py seed_rukn_al_din_locations


python manage.py runserver 8000

```

يقرأ أمر `seed_admin_areas` الملف `backend/licenses/data/damascus_admin_areas.geojson` ويضيف أو يحدّث 16 بلدية و98 حيًا في جدول `admin_areas`. يمكن إعادة تشغيله دون تكرار السجلات. لا يضيف بيانات إلى جداول المواطنين أو التراخيص.

للتحقق من العدد:

تفاصيل إعداد PostgreSQL وتشغيل Django في [backend/README.md](backend/README.md).

تشغبل frontend
cd frontend

npm install
npm run dev
