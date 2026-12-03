// Optional PM2 config for VPS deployment (same pattern as BJI OMS).
// Usage: npm run build && pm2 start ecosystem.config.js
// Frontend on :3000, backend API on :3001; nginx proxies / -> 3000 and /api/ -> 3001.
module.exports = {
  apps: [
    {
      name: 'storehub-frontend',
      cwd: './apps/frontend',
      script: 'node_modules/.bin/next',
      args: 'start -p 3000',
      env: { NODE_ENV: 'production', PORT: '3000' },
    },
    {
      name: 'storehub-backend',
      cwd: './apps/backend',
      script: 'dist/main.js',
      env: { NODE_ENV: 'production', PORT: '3001' },
    },
  ],
};
