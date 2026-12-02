import django.db.models.deletion
from django.db import migrations, models


ROWS = [
    ('seasonal-licenses', 'الرخص الموسمية'),
    ('kiosks', 'الأكشاك'),
    ('eid-squares', 'ساحات العيد'),
    ('interactive-markets', 'أسواق تفاعلية'),
    ('investment-centers', 'مراكز استثمارية'),
]


def seed_categories(apps, schema_editor):
    Category = apps.get_model('licenses', 'Category')
    Locations = apps.get_model('licenses', 'Locations')
    for slug, name in ROWS:
        Category.objects.update_or_create(slug=slug, defaults={'name': name})
    Locations.objects.filter(category__isnull=True).update(
        category=Category.objects.get(slug='seasonal-licenses')
    )


class Migration(migrations.Migration):
    dependencies = [('licenses', '0002_move_location_text_to_license')]

    operations = [
        migrations.CreateModel(
            name='Category',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('slug', models.SlugField(unique=True)),
                ('name', models.CharField(max_length=100)),
            ],
            options={'db_table': 'categories', 'ordering': ['id'], 'verbose_name': 'صنف', 'verbose_name_plural': 'الأصناف'},
        ),
        migrations.AddField(
            model_name='locations', name='category',
            field=models.ForeignKey(null=True, on_delete=django.db.models.deletion.PROTECT,
                                    related_name='locations', to='licenses.category', verbose_name='الصنف'),
        ),
        migrations.RunPython(seed_categories, migrations.RunPython.noop),
        migrations.AlterField(
            model_name='locations', name='category',
            field=models.ForeignKey(on_delete=django.db.models.deletion.PROTECT,
                                    related_name='locations', to='licenses.category', verbose_name='الصنف'),
        ),
    ]
