# 🚀 BACKEND DEPLOYMENT TO RENDER - COMPLETE GUIDE

## Current Status
- ✅ Frontend: https://nive-flint-interpreter.netlify.app (LIVE)
- ✅ Code: Pushed to GitHub (https://github.com/ab4558595-cyber/flint-lang)
- ✅ Local DB: MongoDB running on localhost:27017
- ⏳ Backend: Ready for Render deployment

---

## Step 1: Connect GitHub to Render

1. Go to **https://render.com**
2. Click **"Sign Up"** (or login if you have an account)
3. **Choose "Continue with GitHub"**
4. Authorize Render to access your GitHub account
5. You should now be on the Render Dashboard

---

## Step 2: Create a New Web Service

1. In Render Dashboard, click **"New +"** button (top right)
2. Select **"Web Service"**
3. A list of your GitHub repositories will appear
4. Find and select: **`flint-lang`**
5. Click **"Connect"**

---

## Step 3: Configure the Service

Fill in the following details:

| Field | Value |
|-------|-------|
| **Name** | `flint-backend` |
| **Environment** | `Python 3` |
| **Region** | Keep default (closest to you) |
| **Branch** | `main` |
| **Build Command** | `cd backend && pip install -r requirements.txt` |
| **Start Command** | `cd backend && uvicorn server:app --host 0.0.0.0 --port 8000` |
| **Instance Type** | `Free` (or paid if needed) |

---

## Step 4: Add Environment Variables

Click **"Advanced"** to expand the advanced options.

Under **"Environment Variables"**, add these variables:

```
Key: MONGO_URL
Value: mongodb://localhost:27017/flint

Key: DB_NAME
Value: flint

Key: JWT_SECRET
Value: flint-super-secret-change-in-prod-8f3a9c2e

Key: EMERGENT_LLM_KEY
Value: sk-emergent-8858bB28971D921E0E

Key: CORS_ORIGINS
Value: https://nive-flint-interpreter.netlify.app

Key: PYTHONUNBUFFERED
Value: 1
```

**Click "Add Environment Variable" for each one**

---

## Step 5: Deploy

1. Scroll down and click **"Create Web Service"**
2. Render will start the deployment process
3. Watch the **"Events"** tab for build logs
4. Deployment typically takes 2-5 minutes

---

## Step 6: Get Your Backend URL

Once deployment is complete:

1. You'll see your service dashboard
2. Look for the **"URL"** at the top
3. It will be something like: `https://flint-backend-XXXXX.onrender.com`
4. **Copy this URL** - you'll need it next

---

## Step 7: Test Backend Health

Test if your backend is running:

```bash
curl https://your-render-url/api/
```

Should return:
```json
{"message": "Flint API online", "language": "Flint"}
```

---

## Step 8: Connect Frontend to Backend

Now update your frontend to use the backend:

### Option A: Using Environment Variable (Recommended)

1. Edit: `/app/frontend/.env.production`
2. Update the value:
   ```
   REACT_APP_BACKEND_URL=https://your-render-url.onrender.com
   ```
3. Rebuild and redeploy:
   ```bash
   cd /app/frontend
   npm run build
   netlify deploy --prod
   ```

### Option B: Direct Edit

Edit `/app/frontend/src/lib/api.js` and change:
```javascript
const BACKEND_URL = "https://your-render-url.onrender.com";
```

Then rebuild and deploy.

---

## Step 9: Test the Full Stack

1. Visit: **https://nive-flint-interpreter.netlify.app**
2. Try to **Register** a new account
3. Try to **Log in**
4. Try to **Generate Code** (e.g., "Print hello world")
5. Check browser console for any errors (F12)

---

## ⚠️ Important Notes

### MongoDB Local Connection
- For development (testing locally): Works fine
- For production (Render): Need cloud MongoDB
  - Use **MongoDB Atlas** (free tier): https://www.mongodb.com/cloud/atlas
  - Create a cluster and get connection string
  - Update `MONGO_URL` in Render environment variables

### CORS Issues
- If you get CORS errors, verify `CORS_ORIGINS` matches your frontend URL exactly
- Currently set to: `https://nive-flint-interpreter.netlify.app`

### Free Tier Limitations
- Render free tier services sleep after 15 min of inactivity
- First request after sleep takes 30-60 seconds
- Upgrade to paid if you need always-on service

---

## 🆘 Troubleshooting

### Backend won't start
- Check build logs in Render dashboard
- Verify Python 3 is available
- Check `requirements.txt` has all dependencies

### Can't connect to MongoDB
- Check MongoDB is running locally (for dev)
- For Render deployment, use MongoDB Atlas connection string
- Verify connection string format

### CORS errors in browser
- Check `CORS_ORIGINS` environment variable
- Must match frontend URL exactly (including https://)
- Redeploy backend after changing

### Registration/Login fails
- Check backend logs in Render Events tab
- Verify database connection with: `curl YOUR_BACKEND_URL/api/`
- Check that all environment variables are set

### Code generation fails
- Verify `EMERGENT_LLM_KEY` is set correctly
- Check Anthropic API is working
- Check backend logs for errors

---

## 📋 Checklist

- [ ] GitHub repository connected
- [ ] Render web service created
- [ ] All environment variables set
- [ ] Backend deployed successfully
- [ ] Backend health check passes
- [ ] Frontend updated with backend URL
- [ ] Frontend redeployed to Netlify
- [ ] Registration works
- [ ] Code generation works
- [ ] Full stack tested

---

## 🔗 Useful Links

- **Frontend:** https://nive-flint-interpreter.netlify.app
- **GitHub:** https://github.com/ab4558595-cyber/flint-lang
- **Render Dashboard:** https://dashboard.render.com
- **Netlify Dashboard:** https://app.netlify.com/projects/nive-flint-interpreter
- **MongoDB Atlas:** https://cloud.mongodb.com

---

## Next Step: Production Upgrades

For production, consider:
1. **MongoDB Atlas** instead of local MongoDB
2. **Paid Render plan** (free tier sleeps)
3. **Custom domain** for your app
4. **Automated backups** for database
5. **Monitoring and alerts**

---

**Ready? Go to https://render.com and start deploying!**
