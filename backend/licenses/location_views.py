import json
from calendar import monthrange
from datetime import date

from django import forms
from django.db import transaction
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_POST
from shapely.geometry import Point, shape

from .models import AdminArea, Category, Citizen, Locations, Seasonal_License, Type


def permit_info(permit):
    return {
        'id': permit.id, 'status': permit.status,
        'citizen_name': permit.citizen.name,
        'type_name': permit.license_type.name,
        'fee': permit.license_type.fee,
        'issue_date': permit.issue_date.isoformat(),
        'expiration_date': permit.expiration_date.isoformat(),
        'location_text': permit.location_text,
        'notes': permit.notes,
    }


def add_months(day, months):
    year, month = divmod(day.year * 12 + day.month - 1 + months, 12)
    month += 1
    return date(year, month, min(day.day, monthrange(year, month)[1]))


@require_GET
def categories(request):
    return JsonResponse({'items': list(Category.objects.values('slug', 'name'))})


@require_GET
def license_types(request):
    today = timezone.localdate()
    items = [{
        'id': item.id, 'name': item.name, 'fee': item.fee,
        'duration': item.duration,
        'expiration_date': add_months(today, item.duration).isoformat(),
    } for item in Type.objects.filter(duration__gt=0)]
    return JsonResponse({'server_date': today.isoformat(), 'items': items})


@require_GET
def location_stats(request):
    locations_query = Locations.objects.all()
    if category := request.GET.get('category'):
        locations_query = locations_query.filter(category__slug=category)
    locations = list(locations_query.values('id', 'longitude', 'latitude'))
    occupied = set(Seasonal_License.objects.filter(status='active').values_list('location_id', flat=True))
    areas = []
    for area in AdminArea.objects.filter(level=9).order_by('name_ar'):
        boundary = shape(area.boundary)
        ids = [loc['id'] for loc in locations if boundary.covers(Point(loc['longitude'], loc['latitude']))]
        count = len(ids)
        busy = sum(location_id in occupied for location_id in ids)
        areas.append({'id': area.id, 'name': area.name_ar.strip(),
                      'total': count, 'occupied': busy, 'available': count - busy})
    total = len(locations)
    busy = sum(loc['id'] in occupied for loc in locations)
    return JsonResponse({'total': total, 'occupied': busy, 'available': total - busy, 'areas': areas})


@require_GET
@ensure_csrf_cookie
def neighborhood_locations(request, area_id=None):
    locations_query = Locations.objects.all()
    if category := request.GET.get('category'):
        locations_query = locations_query.filter(category__slug=category)
    locations = list(locations_query)
    if area_id is not None:
        area = get_object_or_404(AdminArea, pk=area_id, level__in=[9, 10])
        boundary = shape(area.boundary)
        locations = [loc for loc in locations
                     if boundary.covers(Point(loc.longitude, loc.latitude))]
    active = {}
    for permit in (Seasonal_License.objects.filter(
        location_id__in=[loc.id for loc in locations], status='active'
    ).select_related('citizen', 'license_type').order_by('-issue_date', '-id')):
        active.setdefault(permit.location_id, permit)

    features = [{
        'type': 'Feature', 'id': loc.id,
        'geometry': {'type': 'Point', 'coordinates': [loc.longitude, loc.latitude]},
        'properties': {
            'id': loc.id,
            'status': 'active' if loc.id in active else 'available',
            'permit': permit_info(active[loc.id]) if loc.id in active else None,
        },
    } for loc in locations]
    return JsonResponse({'type': 'FeatureCollection', 'features': features, 'count': len(features)})


class PermitForm(forms.Form):
    citizen_name = forms.CharField(max_length=150)
    national_id = forms.CharField(max_length=20)
    type_id = forms.IntegerField(min_value=1)
    location_text = forms.CharField(max_length=150)
    notes = forms.CharField(required=False)


@require_POST
@transaction.atomic
def create_permit(request, location_id):
    try:
        payload = json.loads(request.body)
    except (ValueError, UnicodeDecodeError):
        return JsonResponse({'error': 'Invalid JSON.'}, status=400)
    form = PermitForm(payload)
    if not form.is_valid():
        return JsonResponse({'errors': form.errors}, status=400)

    location = get_object_or_404(Locations.objects.select_for_update(), pk=location_id)
    if Seasonal_License.objects.filter(location=location, status='active').exists():
        return JsonResponse({'error': 'This location already has an active permit.'}, status=409)

    data = form.cleaned_data
    license_type = get_object_or_404(Type, pk=data['type_id'], duration__gt=0)
    issue_date = timezone.localdate()
    citizen, _ = Citizen.objects.get_or_create(
        national_id=data['national_id'], defaults={'name': data['citizen_name']}
    )
    permit = Seasonal_License.objects.create(
        citizen=citizen, license_type=license_type, location=location,
        issue_date=issue_date, expiration_date=add_months(issue_date, license_type.duration),
        location_text=data['location_text'], notes=data['notes'], status='active',
    )
    return JsonResponse({'permit': permit_info(permit)}, status=201)
