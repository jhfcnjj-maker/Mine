import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const API_ROUTES = {
  'kakao-places': '/api/kakao-places.js',
  'neis-academies': '/api/neis-academies.js',
};

/**
 * Vercel Functions(`/api/*.js`)를 `npm run dev`에서도 그대로 실행해 주는 개발용 미들웨어.
 * 그래서 별도 `vercel dev` 없이 Vite 하나로 API 프록시(및 데모 폴백)를 확인할 수 있다.
 */
function localApiDevPlugin() {
  return {
    name: 'local-finder-api-dev',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) return next();

        const url = new URL(req.url, 'http://localhost');
        const route = url.pathname.replace(/^\/api\//, '').replace(/\.js$/, '');
        const modulePath = API_ROUTES[route];
        if (!modulePath) return next();

        try {
          const mod = await server.ssrLoadModule(modulePath);
          const handler = mod.default;
          if (typeof handler !== 'function') {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: 'API handler not found' }));
            return;
          }
          req.query = Object.fromEntries(url.searchParams.entries());
          res.status = (code) => {
            res.statusCode = code;
            return res;
          };
          res.json = (body) => {
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify(body));
            return res;
          };
          await handler(req, res);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: err?.message || '개발 API 오류' }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // .env의 서버 전용 키(KAKAO_REST_API_KEY, NEIS_API_KEY)를 개발 미들웨어가 읽을 수 있게 넘겨준다.
  const env = loadEnv(mode, process.cwd(), '');
  for (const key of ['KAKAO_REST_API_KEY', 'NEIS_API_KEY']) {
    if (!process.env[key] && env[key]) process.env[key] = env[key];
  }

  return {
    plugins: [react(), localApiDevPlugin()],
    server: {
      port: 5173,
      host: true,
    },
    preview: {
      port: 4173,
    },
  };
});
