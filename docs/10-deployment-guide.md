# FinanceDesk — Deployment Guide

## Development Setup

### Prerequisites
- Node.js 18+
- MongoDB 6+ (local or Atlas)
- pnpm (package manager)
- Git

### Backend Setup
```bash
cd backend
cp .env.example .env        # Configure environment variables
pnpm install
pnpm run start:dev          # Runs on http://localhost:3001
```

### Frontend Setup
```bash
cd frontend
cp .env.example .env        # Set VITE_API_URL
pnpm install
pnpm run dev                # Runs on http://localhost:5173
```

### Database Setup
```bash
# Start MongoDB locally
mongod --dbpath /data/db

# Or use MongoDB Atlas (cloud) — set connection string in .env
```

### Seed Default Admin
```bash
cd backend
pnpm run seed               # Creates default admin account
```

---

## Production Deployment Options

### Option 1 — VPS (Recommended for Start)

**Provider:** DigitalOcean / AWS EC2 / Hetzner

**Setup:**
1. Provision Ubuntu 22.04 server
2. Install Node.js, MongoDB, Nginx, PM2
3. Clone repository
4. Build frontend and backend
5. Configure Nginx as reverse proxy
6. Set up SSL with Let's Encrypt

**Commands:**
```bash
# Build backend
cd backend
pnpm install --production
pnpm run build

# Build frontend
cd frontend
pnpm install
pnpm run build              # Output in dist/

# Run backend with PM2
pm2 start dist/main.js --name financedesk-api

# Serve frontend via Nginx
# Copy frontend/dist to /var/www/financedesk
```

**Nginx Config:**
```nginx
server {
    listen 443 ssl;
    server_name financedesk.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/.../fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/.../privkey.pem;

    # Frontend
    location / {
        root /var/www/financedesk;
        try_files $uri /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Option 2 — Railway / Render (Easy PaaS)

- Deploy backend as a service
- Deploy frontend as a static site
- Use MongoDB Atlas for database
- Auto-deploy from GitHub

### Option 3 — Docker

**docker-compose.yml:**
```yaml
version: '3.8'
services:
  mongodb:
    image: mongo:6
    ports:
      - '27017:27017'
    volumes:
      - mongo-data:/data/db

  backend:
    build: ./backend
    ports:
      - '3001:3001'
    environment:
      - MONGODB_URI=mongodb://mongodb:27017/financedesk
      - JWT_SECRET=${JWT_SECRET}
    depends_on:
      - mongodb

  frontend:
    build: ./frontend
    ports:
      - '80:80'
    depends_on:
      - backend

volumes:
  mongo-data:
```

---

## Environment Variables

### Backend (.env)
```
NODE_ENV=production
PORT=3001
MONGODB_URI=mongodb://localhost:27017/financedesk
JWT_SECRET=<strong-random-secret>
JWT_EXPIRES_IN=7d
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
CORS_ORIGIN=https://financedesk.yourdomain.com
```

### Frontend (.env)
```
VITE_API_URL=https://financedesk.yourdomain.com/api
```

---

## Backup Strategy

### Database Backup
```bash
# Daily backup via cron
mongodump --uri="mongodb://localhost:27017/financedesk" --out=/backups/$(date +%Y%m%d)

# Restore
mongorestore --uri="mongodb://localhost:27017/financedesk" /backups/20260324
```

### File Backup
```bash
# Sync uploads to backup location
rsync -avz ./uploads/ /backups/uploads/
```

### Automated Backup (Cron)
```bash
# Add to crontab
0 2 * * * /scripts/backup-db.sh        # Daily at 2 AM
0 3 * * 0 /scripts/backup-files.sh     # Weekly on Sunday at 3 AM
```

---

## Monitoring

### Application
- PM2 monitoring: `pm2 monit`
- Health check endpoint: `GET /api/health`

### Logs
- Backend logs via PM2: `pm2 logs financedesk-api`
- Nginx access/error logs: `/var/log/nginx/`

### Uptime
- Use UptimeRobot or similar for uptime monitoring
- Alert on API health check failure
