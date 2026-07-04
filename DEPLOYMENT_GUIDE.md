# Deployment Instructions

## Frontend Deployment (Netlify)

### Step 1: Authenticate with Netlify
```bash
netlify login
```
This will open a browser window. Authorize the CLI to access your Netlify account.

### Step 2: Build and Deploy Frontend
```bash
cd /app/frontend
npm install
npm run build
netlify deploy --prod
```

### Step 3: Configure Environment Variables (if needed)
In Netlify dashboard → Site settings → Build & deploy → Environment:
- Add any required environment variables

---

## Backend Deployment (Render or Railway)

### Option A: Render (Recommended)

1. **Create Render Account**: https://render.com

2. **Deploy via GitHub (Recommended)**:
   - Push your code to GitHub
   - Connect to Render dashboard
   - Create new Web Service
   - Select your GitHub repo
   - Build Command: `cd backend && pip install -r requirements.txt`
   - Start Command: `cd backend && uvicorn server:app --host 0.0.0.0 --port $PORT`
   - Set Environment Variables:
     - MONGO_URL
     - DB_NAME
     - JWT_SECRET
     - EMERGENT_LLM_KEY
     - CORS_ORIGINS

3. **Deploy via CLI (requires GitHub sync)**:
   ```bash
   # Push to GitHub first
   git add .
   git commit -m "Deployment configuration"
   git push
   
   # Then connect via Render dashboard
   ```

### Option B: Railway

1. **Create Railway Account**: https://railway.app

2. **Deploy using Railway CLI**:
   ```bash
   curl -fsSL https://railway.app/install.sh | bash
   railway login
   cd /app
   railway init
   railway up
   ```

3. **Configure Environment Variables**:
   ```bash
   railway variables set MONGO_URL="mongodb://..."
   railway variables set DB_NAME="test_database"
   railway variables set JWT_SECRET="flint-super-secret-change-in-prod-8f3a9c2e"
   railway variables set EMERGENT_LLM_KEY="sk-emergent-8858bB28971D921E0E"
   railway variables set CORS_ORIGINS="*"
   ```

---

## Post-Deployment

### Update Frontend API Endpoint
After backend is deployed, update the frontend API URL:

Edit `frontend/src/lib/api.js`:
```javascript
const API_URL = "https://your-backend-url.com/api";
```

Then redeploy frontend:
```bash
netlify deploy --prod
```

---

## Troubleshooting

- **Frontend build fails**: Ensure all dependencies are installed
- **Backend connection fails**: Check MongoDB connection string and environment variables
- **CORS errors**: Verify CORS_ORIGINS includes your frontend domain
