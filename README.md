# DebX ATS Resume Analyzer

A professional ATS (Applicant Tracking System) resume analyzer that helps job seekers optimize their resumes for better job application success.

## 🚀 Features

- **Realistic ATS Scoring**: Gate-based scoring system that mimics real ATS behavior
- **Dynamic Keyword Analysis**: Extracts and matches keywords from job descriptions
- **Boolean Logic Validation**: Checks for fundamental requirements (degree, experience, skills)
- **Enhanced Keyword Matching**: Handles abbreviations, synonyms, and context-aware parsing
- **ATS Compatibility Check**: Analyzes resume format for ATS-friendly structure
- **Quantified Achievements**: Identifies and scores impact-driven accomplishments
- **Experience Level Matching**: Aligns resume with job requirements
- **Professional UI**: GPTZero-style design with glassmorphism effects
- **Ad Integration**: Monetization-ready with strategic ad placements
- **Feedback System**: Collects user feedback for continuous improvement

## 🎯 How It Works

1. **Upload Resume**: Support for PDF, DOCX, and TXT formats
2. **Paste Job Description**: Analyze against specific job requirements
3. **Select Experience Level**: Choose from Entry, Mid, Senior, or Executive
4. **Get Analysis**: Receive comprehensive ATS score and recommendations
5. **View Breakdown**: Detailed scoring across keywords, format, achievements, and experience

## 🏗️ Technical Architecture

- **Frontend**: Next.js 14 with React 18
- **Styling**: Tailwind CSS with custom components
- **File Processing**: Mammoth.js for DOCX, PDF.js for PDF files
- **Scoring Engine**: Custom-built ATS simulation with realistic algorithms
- **Deployment**: GitHub Actions CI/CD to Hostinger hosting

## 📊 Scoring Methodology

### Gate-Based System:
- **Gate 0**: Boolean validation (degree, experience, critical skills)
- **Gate 1**: Critical keyword matching
- **Gate 2**: ATS format compatibility
- **Gate 3**: Minimum keyword threshold

### Weighted Scoring:
- **Keywords**: 45% (critical 35%, skills 30%, important 25%, nice 10%)
- **Format**: 25% (ATS compatibility)
- **Achievements**: 15% (quantified impact)
- **Experience**: 15% (level alignment)

## 🚀 Deployment

### Development:
```bash
npm run dev
```

### Production Build:
```bash
npm run build
npm start
```

### GitHub Actions:
- Automatic deployment to Hostinger
- CI/CD pipeline with testing
- Version control and rollback capability

## 💰 Monetization

- **Ad Integration**: Strategic ad placements throughout the app
- **Forced Ad Views**: 5-second ad timer before analysis
- **Multiple Ad Networks**: Google AdSense, Media.net, PropellerAds
- **Revenue Tracking**: Analytics and performance monitoring

## 📈 Analytics & Feedback

- **User Feedback**: Comprehensive feedback collection system
- **Performance Metrics**: Page load speed, user engagement
- **Error Monitoring**: Real-time error tracking and alerts
- **A/B Testing**: Optimize ad placement and user experience

## 🔧 Configuration

### Environment Variables:
```env
NODE_ENV=production
NEXT_PUBLIC_SITE_URL=https://debx.ai
```

### Ad Network Setup:
- Google AdSense integration
- Multiple ad placement strategies
- Revenue optimization techniques

## 📄 License

This project is proprietary software. All rights reserved.

## 🤝 Support

- **Issues**: Report bugs via GitHub Issues
- **Features**: Request new features via GitHub Discussions
- **Feedback**: Built-in feedback system in the application

---

**Made with ❤️ for job seekers worldwide**