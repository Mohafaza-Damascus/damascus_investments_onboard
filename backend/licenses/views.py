from django.http import JsonResponse
from django.views.decorators.http import require_GET

from .models import AdminArea


@require_GET
def admin_areas(request):
    features = []
    for area in AdminArea.objects.select_related('parent'):
        features.append({
            'type': 'Feature',
            'id': area.id,
            'properties': {
                'id': area.id,
                'name_ar': area.name_ar,
                'name_en': area.name_en,
                'code': area.code,
                'level': area.level,
                'level_name': 'بلدية' if area.level == 9 else 'حي',
                'parent_id': area.parent_id,
                'parent_name_ar': area.parent.name_ar if area.parent else '',
            },
            'geometry': area.boundary,
        })
    return JsonResponse({'type': 'FeatureCollection', 'features': features, 'count': len(features)})
