from django.db import models

# Create your models here.


# 
class AdminArea(models.Model):
    """
    التقسيمات الإدارية الرسمية (محافظة دمشق -> البلديات والدوائر الخدمية -> الأحياء)
    Level 4: المحافظة (Damascus)
    Level 9: البلدية / الدائرة الخدمية (Municipality)
    Level 10: الحي (Neighborhood)
    """
    name_ar = models.CharField(max_length=150, verbose_name="الاسم بالعربية", db_index=True)
    name_en = models.CharField(max_length=150, blank=True, verbose_name="الاسم بالإنجليزية")
    code = models.CharField(max_length=50, verbose_name="الرمز الإداري")
    pcode = models.CharField(max_length=50, blank=True, null=True, verbose_name="P-Code")
    level = models.IntegerField(verbose_name="المستوى الإداري", db_index=True)
    parent = models.ForeignKey(
        'self',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='children',
        verbose_name="المنطقة الأب"
    )
    boundary = models.JSONField(verbose_name="مضلع الحدود الجغرافية GeoJSON")
    search_text = models.CharField(max_length=500, blank=True, db_index=True, verbose_name="نص البحث المعاير")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'admin_areas'
        verbose_name = "منطقة إدارية"
        verbose_name_plural = "التقسيمات الإدارية"
        ordering = ['level', 'id']
        indexes = [
            models.Index(fields=['level', 'code']),
            models.Index(fields=['search_text']),
        ]

    def save(self, *args, **kwargs):
        parent_name = self.parent.name_ar if self.parent else ""
        super().save(*args, **kwargs)

    def __str__(self):
        level_label = "حي" if self.level == 10 else "بلدية" if self.level == 9 else "محافظة"
        return f"{level_label}: {self.name_ar} ({self.code})"

class Citizen(models.Model):
    """
    نموذج المواطن
    """
    name = models.CharField(max_length=150, verbose_name="الاسم الكامل")
    national_id = models.CharField(max_length=20, unique=True, verbose_name="الرقم الوطني")
    phone_number = models.CharField(max_length=20,null=True, blank=True, verbose_name="رقم الهاتف")
    address = models.CharField(max_length=255,null=True, blank=True, verbose_name="العنوان")
    
    class Meta:
        db_table = 'citizens'
        verbose_name = "مواطن"
        verbose_name_plural = "المواطنون"
        ordering = ['name']
        indexes = [
            models.Index(fields=['national_id']),
        ]

    def __str__(self):
        return f"{self.name} ({self.national_id})"
    
class Type(models.Model):
    """
    نموذج نوع الترخيص
    """
    name = models.CharField(max_length=150, verbose_name="اسم نوع الترخيص")
    description = models.TextField(blank=True, verbose_name="وصف نوع الترخيص")
    start_date = models.DateField(null=True, blank=True, verbose_name="تاريخ بدء الترخيص")
    duration = models.IntegerField(null=True, blank=True, verbose_name="مدة الترخيص ")    
    fee = models.IntegerField( blank=True, verbose_name="رسوم الترخيص")
    
    
    class Meta:
        db_table = 'types'
        verbose_name = "نوع الترخيص"
        verbose_name_plural = "أنواع التراخيص"
        ordering = ['name']

    def __str__(self):
        return self.name
    
class Category(models.Model):
    """
    نموذج الصنف 
    """
    
    slug = models.SlugField(unique=True)
    name = models.CharField(max_length=100)

    class Meta:
        db_table = 'categories'
        ordering = ['id']
        verbose_name = 'صنف'
        verbose_name_plural = 'الأصناف'

    def __str__(self):
        return self.name


class Locations(models.Model):
    """
    نموذج الموقع الجغرافي
    """
    longitude = models.FloatField(verbose_name="خط الطول")
    latitude = models.FloatField(verbose_name="خط العرض")
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='locations', verbose_name='الصنف')
    class Meta:
        db_table = 'locations'
        verbose_name = "الموقع الجغرافي"
        verbose_name_plural = "المواقع الجغرافية"
        ordering = ['id']

    def __str__(self):
        return f"{self.longitude}, {self.latitude}"
    
class Seasonal_License(models.Model):
    """
    نموذج الترخيص الموسمي
    """
    citizen = models.ForeignKey(Citizen, on_delete=models.CASCADE, verbose_name="المواطن")
    license_type = models.ForeignKey(Type, on_delete=models.CASCADE, verbose_name="نوع الترخيص")
    location = models.ForeignKey(Locations, on_delete=models.CASCADE, verbose_name="الموقع الجغرافي")
    issue_date = models.DateField(verbose_name="تاريخ إصدار الترخيص")
    expiration_date = models.DateField(verbose_name="تاريخ انتهاء الترخيص")
    status = models.CharField(max_length=50, choices=[('active', 'نشط'), ('expired', 'منتهي'), ('revoked', 'ملغى')], default='active', verbose_name="حالة الترخيص")
    conditions = models.TextField(blank=True, verbose_name="شروط الترخيص")
    notes = models.TextField(blank=True, verbose_name="ملاحظات إضافية")
    location_text = models.CharField(max_length=150, verbose_name=" الموقع التفصيلي")

    class Meta:
        db_table = 'seasonal_licenses'
        verbose_name = "الترخيص الموسمي"
        verbose_name_plural = "التراخيص الموسمية"
        ordering = ['-issue_date']

    def __str__(self):
        return f"ترخيص موسمي للمواطن {self.citizen.name} ({self.license_type.name})"
