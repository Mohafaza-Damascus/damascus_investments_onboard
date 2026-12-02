import json
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.db import connection, transaction

from licenses.models import AdminArea


DATA_FILE = Path(__file__).resolve().parents[2] / 'data' / 'damascus_admin_areas.geojson'


class Command(BaseCommand):
    help = 'Seed Damascus municipalities and neighborhoods from the bundled GeoJSON file.'

    def handle(self, *args, **options):
        features = json.loads(DATA_FILE.read_text(encoding='utf-8'))['features']
        municipalities = [f for f in features if f['properties']['level'] == 9]
        neighborhoods = [f for f in features if f['properties']['level'] == 10]
        municipality_ids = {f['properties']['id'] for f in municipalities}
        if any(f['properties']['parent_id'] not in municipality_ids for f in neighborhoods):
            raise CommandError('A neighborhood references a municipality missing from the seed data.')

        with transaction.atomic():
            for feature in municipalities + neighborhoods:
                props = feature['properties']
                AdminArea.objects.update_or_create(
                    id=props['id'],
                    defaults={
                        'name_ar': props['name_ar'],
                        'name_en': props.get('name_en') or '',
                        'code': props.get('code') or '',
                        'pcode': props.get('pcode'),
                        'level': props['level'],
                        'parent_id': props['parent_id'] if props['level'] == 10 else None,
                        'boundary': feature['geometry'],
                        'search_text': ' '.join(filter(None, (
                            props['name_ar'], props.get('name_en'), props.get('code'),
                        ))),
                    },
                )

            # Imported IDs are explicit, so advance PostgreSQL's generated ID sequence.
            with connection.cursor() as cursor:
                cursor.execute(
                    "SELECT setval(pg_get_serial_sequence('admin_areas', 'id'), "
                    "GREATEST((SELECT COALESCE(MAX(id), 1) FROM admin_areas), 1), true)"
                )

        self.stdout.write(self.style.SUCCESS(
            f'Seeded {len(municipalities)} municipalities and {len(neighborhoods)} neighborhoods.'
        ))
