from django.core.management.base import BaseCommand
from django.db import transaction

from licenses.models import Category, Locations


ROWS = [
    ('seasonal-licenses', 'الرخص الموسمية'),
    ('kiosks', 'الأكشاك'),
    ('eid-squares', 'ساحات العيد'),
    ('interactive-markets', 'أسواق تفاعلية'),
    ('investment-centers', 'مراكز استثمارية'),
]


class Command(BaseCommand):
    help = 'Seed the five categories and assign uncategorized locations to seasonal licenses.'

    @transaction.atomic
    def handle(self, *args, **options):
        for slug, name in ROWS:
            Category.objects.update_or_create(slug=slug, defaults={'name': name})
        assigned = Locations.objects.filter(category__isnull=True).update(
            category=Category.objects.get(slug='seasonal-licenses')
        )
        self.stdout.write(self.style.SUCCESS(f'Seeded {len(ROWS)} categories; assigned {assigned} locations.'))
