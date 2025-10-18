# 🚀 DebX.ai Deployment Guide for Hostinger

## Step 1: Upload Files to Hostinger

### Files to Upload:
1. **Upload the entire `.next` folder** (generated build)
2. **Upload `public` folder** 
3. **Upload `package.json`**
4. **Upload `next.config.js`**
5. **Upload `tailwind.config.js`**
6. **Upload `postcss.config.js`**

### Hostinger File Structure:
```
public_html/
├── .next/           (entire build folder)
├── public/          (static assets)
├── package.json
├── next.config.js
├── tailwind.config.js
├── postcss.config.js
└── server.js        (we'll create this)
```

## Step 2: Create Server File

Create `server.js` in your Hostinger root directory:

```javascript
const { createServer } = require('http')
const { parse } = require('url')
const next = require('next')

const dev = process.env.NODE_ENV !== 'production'
const hostname = 'localhost'
const port = process.env.PORT || 3000

const app = next({ dev, hostname, port })
const handle = app.getRequestHandler()

app.prepare().then(() => {
  createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true)
      await handle(req, res, parsedUrl)
    } catch (err) {
      console.error('Error occurred handling', req.url, err)
      res.statusCode = 500
      res.end('internal server error')
    }
  }).listen(port, (err) => {
    if (err) throw err
    console.log(`> Ready on http://${hostname}:${port}`)
  })
})
```

## Step 3: Install Dependencies

In Hostinger terminal/SSH:
```bash
npm install
npm install next@14.0.4 react@18 react-dom@18
```

## Step 4: Configure Domain

1. **Point your domain** `Debx.ai` to Hostinger
2. **Set up SSL certificate** (Let's Encrypt - free)
3. **Configure DNS** to point to Hostinger servers

## Step 5: Environment Variables

Create `.env.local` file:
```
NODE_ENV=production
NEXT_PUBLIC_SITE_URL=https://debx.ai
```

## Step 6: Start the Server

```bash
npm start
# or
node server.js
```

## Step 7: Set Up Process Management (PM2)

Install PM2 for process management:
```bash
npm install -g pm2
pm2 start server.js --name "debx-app"
pm2 startup
pm2 save
```

## Step 8: Configure Hostinger

### Node.js Settings:
- **Node.js Version**: 18.x or higher
- **Application Root**: `/public_html`
- **Application URL**: `https://debx.ai`
- **Application Startup File**: `server.js`

### SSL Certificate:
- Enable Let's Encrypt SSL
- Force HTTPS redirect

## Step 9: Test Your Deployment

1. Visit `https://debx.ai`
2. Test all features:
   - Resume upload
   - Analysis functionality
   - Feedback system
   - Ad modals

## Step 10: Set Up Analytics

Add to your app:
1. **Google Analytics** tracking code
2. **Google Search Console** verification
3. **Google AdSense** (if approved)

## Troubleshooting:

### Common Issues:
1. **Build errors**: Make sure all dependencies are installed
2. **Port issues**: Use process.env.PORT
3. **SSL issues**: Enable SSL in Hostinger panel
4. **File permissions**: Set correct permissions (755 for folders, 644 for files)

### Support:
- Hostinger support documentation
- Next.js deployment guide
- PM2 documentation

## Next Steps After Deployment:

1. **Set up Google Analytics**
2. **Apply for Google AdSense**
3. **Create social media accounts**
4. **Set up email marketing**
5. **Start content marketing**

---

**Note**: This guide assumes you have Node.js hosting enabled on Hostinger. If not, you may need to upgrade your hosting plan or use a different deployment method.
