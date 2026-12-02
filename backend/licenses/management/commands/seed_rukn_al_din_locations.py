import json
from pathlib import Path

from django.core.management.base import BaseCommand
from django.db import transaction

from licenses.models import Category, Locations


DATA_FILE = Path(__file__).resolve().parents[2] / 'data' / 'rukn_al_din_2025.json'


class Command(BaseCommand):
    help = 'Seed the Rukn al-Din worksheet locations; no licenses are created.'

    @transaction.atomic
    def handle(self, *args, **options):
        points = json.loads(DATA_FILE.read_text(encoding='utf-8'))
        category = Category.objects.get(slug='seasonal-licenses')
        created = 0
        for point in points:
            _, is_new = Locations.objects.get_or_create(
                longitude=point['longitude'], latitude=point['latitude'],
                defaults={'category': category},
            )
            created += is_new
        self.stdout.write(self.style.SUCCESS(
            f'Processed {len(points)} locations; created {created} new locations.'
        ))
