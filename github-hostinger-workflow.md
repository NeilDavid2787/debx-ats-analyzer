# 🚀 GitHub + Hostinger CI/CD Workflow Setup

## 🎯 **Your Professional Development Workflow**

```
Local Development → GitHub → Auto Deploy → Hostinger (Debx.ai)
```

## **Step 1: GitHub Repository Setup**

### **A. Create GitHub Repository**
1. Go to [GitHub.com](https://github.com)
2. Click "New Repository"
3. Name: `debx-ats-analyzer`
4. Description: "Professional ATS Resume Analyzer with Ad Integration"
5. Make it **Public** (for better visibility)
6. **Don't** initialize with README (we already have files)

### **B. Connect Local Repository to GitHub**
```bash
# Add GitHub remote
git remote add origin https://github.com/YOUR_USERNAME/debx-ats-analyzer.git

# Push to GitHub
git push -u origin main
```

## **Step 2: Hostinger Setup**

### **A. Enable Node.js on Hostinger**
1. Login to Hostinger control panel
2. Go to **Advanced** → **Node.js**
3. Enable Node.js
4. Set version to **18.x**
5. Set Application Root to `/public_html`
6. Set Application Startup File to `server.js`

### **B. Set Up SSH Access**
1. Go to **Advanced** → **SSH Access**
2. Generate SSH key pair
3. Download private key
4. Note your SSH connection details

### **C. Clone Repository on Hostinger**
```bash
# SSH into your Hostinger server
ssh username@your-server.hostinger.com

# Navigate to public_html
cd public_html

# Clone your repository
git clone https://github.com/YOUR_USERNAME/debx-ats-analyzer.git .

# Install dependencies
npm install

# Build the application
npm run build

# Start with PM2
npm install -g pm2
pm2 start server.js --name "debx-app"
pm2 startup
pm2 save
```

## **Step 3: GitHub Actions Setup**

### **A. Add Secrets to GitHub**
1. Go to your GitHub repository
2. Click **Settings** → **Secrets and variables** → **Actions**
3. Add these secrets:
   - `HOSTINGER_HOST`: Your server IP/hostname
   - `HOSTINGER_USERNAME`: Your SSH username
   - `HOSTINGER_SSH_KEY`: Your private SSH key content

### **B. Test the Workflow**
```bash
# Make a small change locally
echo "# Test" >> README.md

# Commit and push
git add .
git commit -m "Test deployment workflow"
git push origin main
```

## **Step 4: Domain Configuration**

### **A. Point Domain to Hostinger**
1. Go to your domain registrar
2. Update DNS settings:
   - **A Record**: `@` → Your Hostinger IP
   - **CNAME**: `www` → `debx.ai`

### **B. SSL Certificate**
1. In Hostinger panel, go to **SSL**
2. Enable **Let's Encrypt SSL**
3. Force HTTPS redirect

## **Step 5: Production Testing**

### **A. Test Your Live Site**
1. Visit `https://debx.ai`
2. Test all features:
   - Resume upload
   - Analysis functionality
   - Feedback system
   - Ad modals

### **B. Monitor Performance**
```bash
# Check PM2 status
pm2 status

# View logs
pm2 logs debx-app

# Monitor resources
pm2 monit
```

## 🔄 **Your Development Workflow**

### **Making Changes:**
```bash
# 1. Make changes locally
# 2. Test locally
npm run dev

# 3. Commit changes
git add .
git commit -m "Your change description"

# 4. Push to GitHub
git push origin main

# 5. GitHub Actions automatically deploys to Hostinger
# 6. Changes are live on debx.ai within minutes!
```

### **Benefits of This Setup:**
- ✅ **Version control** - Track all changes
- ✅ **Automatic deployment** - No manual uploads
- ✅ **Rollback capability** - Easy to revert changes
- ✅ **Collaboration** - Others can contribute
- ✅ **Backup** - Code is safely stored on GitHub
- ✅ **Professional workflow** - Industry standard

## 🛠 **Troubleshooting**

### **Common Issues:**

#### **1. GitHub Actions Fails**
```bash
# Check secrets are set correctly
# Verify SSH key permissions
# Ensure server has Node.js installed
```

#### **2. Deployment Doesn't Work**
```bash
# Check PM2 status
pm2 status

# Restart the app
pm2 restart debx-app

# Check logs
pm2 logs debx-app
```

#### **3. SSL Issues**
```bash
# Re-enable SSL in Hostinger panel
# Check DNS propagation
# Wait 24-48 hours for full propagation
```

## 📊 **Monitoring & Analytics**

### **Set Up Monitoring:**
1. **Google Analytics** - Track visitors
2. **Google Search Console** - Monitor SEO
3. **PM2 Monitoring** - Server performance
4. **Uptime monitoring** - Service availability

### **Key Metrics to Track:**
- **Deployment frequency** - How often you update
- **Deployment success rate** - % of successful deployments
- **Site uptime** - 99.9%+ target
- **Page load speed** - <3 seconds target
- **User engagement** - Time on site, bounce rate

## 🎯 **Next Steps After Setup**

### **Week 1:**
- [ ] Set up GitHub repository
- [ ] Configure Hostinger
- [ ] Test deployment workflow
- [ ] Go live with debx.ai

### **Week 2:**
- [ ] Apply for Google AdSense
- [ ] Set up analytics
- [ ] Start collecting user feedback
- [ ] Monitor performance

### **Week 3:**
- [ ] Optimize based on feedback
- [ ] Add new features
- [ ] Improve ad placement
- [ ] Scale up marketing

---

## 💡 **Pro Tips**

1. **Always test locally** before pushing to GitHub
2. **Use descriptive commit messages** for better tracking
3. **Keep your dependencies updated** for security
4. **Monitor your server resources** to avoid crashes
5. **Backup your database** regularly (when you add one)

**This setup gives you a professional, scalable development workflow that can grow with your business!** 🚀
