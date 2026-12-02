from django.http import HttpResponse
from django.middleware.csrf import CsrfViewMiddleware, get_token
from django.test import RequestFactory, SimpleTestCase


class PermitCsrfTests(SimpleTestCase):
    def check_csrf(self, origin, include_token=True):
        factory = RequestFactory()
        bootstrap = factory.get('/api/locations/')
        token = get_token(bootstrap)
        request = factory.post(
            '/api/locations/31/licenses/',
            data='{}', content_type='application/json',
            HTTP_HOST='127.0.0.1:8000', HTTP_ORIGIN=origin,
            HTTP_X_CSRFTOKEN=token if include_token else '',
        )
        request.COOKIES['csrftoken'] = bootstrap.META['CSRF_COOKIE']
        view = lambda request: HttpResponse()
        middleware = CsrfViewMiddleware(view)
        middleware.process_request(request)
        return middleware.process_view(request, view, (), {})

    def test_frontend_origins_accept_valid_token(self):
        for host in ('localhost', '127.0.0.1'):
            for port in (3000, 3001, 3300):
                with self.subTest(host=host, port=port):
                    self.assertIsNone(self.check_csrf(f'http://{host}:{port}'))

    def test_frontend_still_requires_token(self):
        self.assertEqual(self.check_csrf('http://localhost:3000', False).status_code, 403)

    def test_untrusted_origin_is_rejected(self):
        self.assertEqual(self.check_csrf('https://untrusted.example').status_code, 403)
