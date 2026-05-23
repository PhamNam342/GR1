# Deploy GR1

## Backend with Docker

1. Create the backend env file:

```bash
cp backend/.env.example backend/.env
```

2. Update `backend/.env` with production values:

```env
PORT=3000
CORS_ORIGIN=https://your-frontend.vercel.app

DB_HOST=your-db-host
DB_PORT=5432
DB_USER=your-db-user
DB_PASSWORD=your-db-password
DB_NAME=your-db-name

MQTT_BROKER_URL=mqtt://your-mqtt-host:1883
MQTT_USERNAME=your-mqtt-user
MQTT_PASSWORD=your-mqtt-password
MQTT_TOPIC=your-topic
```

3. Build and run:

```bash
docker compose up -d --build
```

The backend listens on `http://localhost:3000` by default.

## Frontend with Vercel

Use `frontend` as the Vercel project root.

Vercel settings:

```text
Framework Preset: Vite
Build Command: npm run build
Output Directory: dist
Install Command: npm ci
```

Set this Vercel environment variable:

```env
VITE_API_URL=https://your-backend-domain.com
```

If you deploy with the Vercel CLI:

```bash
cd frontend
vercel
vercel --prod
```

After Vercel gives you the frontend URL, update backend `CORS_ORIGIN` to that URL and restart the backend container:

```bash
docker compose up -d --build
```
