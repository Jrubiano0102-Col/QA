import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 10,
  duration: '60s',
  thresholds: {
    http_req_duration: ['p(95)<200'], // API local en memoria: 200 ms deja margen amplio
    http_req_failed: ['rate<0.01'],   // menos del 1 % de errores
    checks: ['rate>0.99'],
  },
};

export default function () {
  const res = http.get('http://127.0.0.1:3035/productos');
  check(res, {
    'estado 200': (r) => r.status === 200,
    'contiene el Cuaderno': (r) => r.status === 200 && r.json().some((p) => p.nombre === 'Cuaderno'),
  });
  sleep(1);
}
