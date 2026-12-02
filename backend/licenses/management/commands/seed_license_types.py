from django.core.management.base import BaseCommand
from django.utils import timezone

from licenses.models import Type # type: ignore


# تفريغ أولي للصورة المرفقة؛ راجع الأسماء والأوصاف والرسوم غير الواضحة قبل الاستخدام الفعلي.
# القيم: الاسم، الوصف، المدة بالأشهر، الرسم بالليرة السورية.

ROWS = [
    ("الفستق الحلبي", "مساحة 2×2 م توضع فوقها مظلة قماشية بشكل جميل", 6, 200000),
    ("العوجة والجانرك", "عربة متحركة وغير ثابتة بمساحة 2×2 م", 3, 500000),
    ("تمر هندي وعرق سوس وتوت شامي", "عربة محمولة على الكتف", 12, 500000),
    ("الانكنار", "عربة متحركة وغير ثابتة بمساحة 2×2 م", 3, 500000),
    ("الصبارة", "مساحة 2×2 م توضع فوقها مظلة قماشية بشكل جميل", 6, 200000),
    ("البطيخ", "مساحة 2×2 م توضع فوقها مظلة قماشية بشكل جميل", 4, 2500000),
    ("فول نابت وبليلة وشوندر مسلوق", "عربة متحركة وغير ثابتة بمساحة 2×2 م", 6, 800000),
    ("درة مسلوقة ومشوية", "عربة متحركة وغير ثابتة بمساحة 2×2 م", 6, 500000),
    ("بوشار وترمس وغزل بنات وتماري ومعروك", "عربة متحركة وغير ثابتة بمساحة 2×2 م", 12, 1000000),
]


class Command(BaseCommand):
    help = 'Seed license types from the supplied table image.'

    def handle(self, *args, **options):
        today = timezone.localdate()
        for name, description, duration, fee in ROWS:
            Type.objects.update_or_create(
                name=name,
                defaults={'description': description, 'duration': duration, 'fee': fee},
                create_defaults={
                    'description': description, 'duration': duration,
                    'fee': fee, 'start_date': today,
                },
            )
        self.stdout.write(self.style.SUCCESS(f'Seeded {len(ROWS)} license types.'))
