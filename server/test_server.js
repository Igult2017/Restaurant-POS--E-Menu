
const { NestFactory } = require('@nestjs/core');
const { AppModule } = require('./dist/app.module');
const http = require('http');

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(3000, '0.0.0.0');
  console.log('Server listening on port 3000');
  
  // Test all routes
  async function testGet(path) {
    return new Promise((resolve, reject) => {
      const req = http.request({ hostname: 'localhost', port: 3000, path, method: 'GET', timeout: 5000 }, res => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve({ status: res.statusCode, data }));
      });
      req.on('error', e => resolve({ status: 'error', message: e.message }));
      req.end();
    });
  }
  
  async function testPost(path, body) {
    return new Promise((resolve, reject) => {
      const req = http.request({ hostname: 'localhost', port: 3000, path, method: 'POST', headers: {'Content-Type': 'application/json'}, timeout: 5000 }, res => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve({ status: res.statusCode, data }));
      });
      req.on('error', e => resolve({ status: 'error', message: e.message }));
      req.write(JSON.stringify(body));
      req.end();
    });
  }
  
  console.log('--- Testing endpoints ---');
  const tests = [
    { name: 'GET /menu/categories', path: '/menu/categories', method: 'GET' },
    { name: 'GET /auth/login', path: '/auth/login', method: 'GET' },
    { name: 'POST /auth/login', path: '/auth/login', method: 'POST', body: { email: 'test@test.com', password: 'test123' } },
    { name: 'GET /orders', path: '/orders', method: 'GET' },
    { name: 'GET /reservations', path: '/reservations', method: 'GET' },
    { name: 'GET /offers', path: '/offers', method: 'GET' },
    { name: 'GET /analytics/overview', path: '/analytics/overview', method: 'GET' },
    { name: 'GET /inventory/ingredients', path: '/inventory/ingredients', method: 'GET' },
    { name: 'GET /customers', path: '/customers', method: 'GET' },
    { name: 'GET /kds/tickets', path: '/kds/tickets', method: 'GET' },
    { name: 'GET /whatsapp/campaigns', path: '/whatsapp/campaigns', method: 'GET' },
    { name: 'GET /inventory/availability', path: '/inventory/availability', method: 'GET' },
  ];
  
  for (const t of tests) {
    let result;
    if (t.method === 'GET') {
      result = await testGet(t.path);
    } else {
      result = await testPost(t.path, t.body);
    }
    console.log(t.name + ': ' + result.status);
  }
  
  await app.close();
  process.exit(0);
}
bootstrap().catch(err => { console.error('Error:', err.message); process.exit(1); });

