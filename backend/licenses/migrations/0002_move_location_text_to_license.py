from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('licenses', '0001_initial')]

    operations = [
        migrations.RemoveField(model_name='locations', name='location_text'),
        migrations.AlterModelOptions(
            name='locations',
            options={
                'db_table': 'locations',
                'ordering': ['id'],
                'verbose_name': 'الموقع الجغرافي',
                'verbose_name_plural': 'المواقع الجغرافية',
            },
        ),
        migrations.AddField(
            model_name='seasonal_license',
            name='location_text',
            field=models.CharField(default='', max_length=150, verbose_name=' الموقع التفصيلي'),
            preserve_default=False,
        ),
    ]
