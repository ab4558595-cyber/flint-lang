# 🚂 RAILWAY DEPLOYMENT GUIDE

## ✅ Configuration Ready

Your code is configured for Railway deployment:
- ✓ `railway.json` configured
- ✓ All environment variables set
- ✓ Build & start commands ready
- ✓ Code pushed to GitHub

---

## 🚀 DEPLOY VIA RAILWAY WEB INTERFACE

### Option 1: Quick Deploy (Recommended)

**One-Click Link:**
```
https://railway.app/new?repo=https://github.com/ab4558595-cyber/flint-lang
```

Click the link above and follow these steps:

1. **Authorize GitHub** - Sign in with your GitHub account
2. **Select Repository** - Choose `flint-lang`
3. **Review Configuration** - Railway will auto-detect `railway.json`
4. **Deploy** - Click "Deploy Now"
5. **Wait** - 2-5 minutes for deployment
6. **Get URL** - Copy your backend URL from the Railway dashboard

### Option 2: Manual Dashboard Deployment

1. Go to **https://railway.app**
2. Click **"Start a New Project"**
3. Select **"GitHub"** 
4. Authorize Railway to access GitHub
5. Select repository: **`flint-lang`**
6. Click **"Deploy Now"**
7. Railway auto-detects `railway.json`
8. Wait for deployment to complete

---

## 📋 What Gets Deployed

When you deploy to Railway:

```
Service: flint-backend
Language: Python
Framework: FastAPI + Uvicorn
Database: MongoDB (local or Atlas)
Environment: Auto-configured from railway.json
```

### Environment Variables (Auto-set):
- `MONGO_URL`: mongodb://localhost:27017/flint
- `DB_NAME`: flint
- `JWT_SECRET`: flint-super-secret-change-in-prod-8f3a9c2e
- `EMERGENT_LLM_KEY`: sk-emergent-8858bB28971D921E0E
- `CORS_ORIGINS`: https://nive-flint-interpreter.netlify.app
- `PYTHONUNBUFFERED`: 1

---

## 🔍 After Deployment

Once Railway finishes deploying:

1. **Get Backend URL**
   - Look for: `https://[project-name]-production.up.railway.app`
   - Or find in Railway Dashboard under "Deployment"

2. **Test Backend Health**
   ```bash
   curl https://your-railway-url/api/
   ```
   Should return:
   ```json
   {"message": "Flint API online", "language": "Flint"}
   ```

3. **Update Frontend**
   ```bash
   cd /app/frontend
   # Edit .env.production
   REACT_APP_BACKEND_URL=https://your-railway-url
   
   npm run build
   netlify deploy --prod
   ```

---

## 🔗 QUICK DEPLOY LINK

👉 **Click here to deploy on Railway:**

### https://railway.app/new?repo=https://github.com/ab4558595-cyber/flint-lang

---

## 📚 Railway vs Render

| Feature | Railway | Render |
|---------|---------|--------|
| Free Tier | $5/month credit | Unlimited free |
| Auto-Deploy | ✅ Yes | ✅ Yes |
| GitHub Integration | ✅ Yes | ✅ Yes |
| Config Detection | ✅ railway.json | ✅ render.yaml |
| Performance | ⚡ Fast | ⚡ Fast |
| Sleep/Wake | No sleep | 15min sleep |

---

## ⚠️ Important Notes

### For Local MongoDB:
- Works fine for testing
- **For production:** Use MongoDB Atlas (free tier available)
  - https://www.mongodb.com/cloud/atlas
  - Create a cluster
  - Get connection string
  - Update `MONGO_URL` in Railway dashboard

### Railway Features:
- **Logs:** View in real-time on dashboard
- **Restart:** One-click restart service
- **Rollback:** Easy version rollback
- **Scaling:** Scale up/down as needed
- **Custom Domain:** Attach your own domain

---

## 🆘 Troubleshooting

### Build fails:
- Check build logs in Railway dashboard
- Ensure `requirements.txt` is correct
- Verify Python version compatibility

### Connection errors:
- Check MongoDB connection string
- Verify all environment variables are set
- Look at deployment logs

### CORS errors:
- Verify `CORS_ORIGINS` environment variable
- Should match frontend URL exactly
- Restart service after changing

### Code generation fails:
- Check `EMERGENT_LLM_KEY` is correct
- Verify Anthropic API is working
- Review service logs

---

## 📞 Next Steps

1. **Deploy Backend:**
   - Click: https://railway.app/new?repo=https://github.com/ab4558595-cyber/flint-lang
   - Or go to Railway dashboard manually

2. **Get Backend URL:**
   - Copy from Railway dashboard

3. **Update & Redeploy Frontend:**
   - Set `REACT_APP_BACKEND_URL` in `.env.production`
   - Run `netlify deploy --prod`

4. **Test Full Stack:**
   - Visit: https://nive-flint-interpreter.netlify.app
   - Register → Login → Try code generation

---

## 🎯 Summary

✅ Code ready for Railway  
✅ railway.json configured  
✅ All env vars set  
✅ GitHub integration ready  

👉 **Ready to deploy?**  
**Click:** https://railway.app/new?repo=https://github.com/ab4558595-cyber/flint-lang

---

**Once deployed, send me your Railway backend URL and I'll complete the integration!**
