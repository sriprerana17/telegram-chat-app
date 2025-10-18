# Production Environment Variables

## Firebase Configuration

Copy this template and fill in your Firebase production project credentials.

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_production_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_DATABASE_URL=https://your-project-id.firebaseio.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

## Setup Instructions

### 1. Create Production Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Name: "nexus-workspace-prod"
4. Enable Google Analytics (recommended)
5. Create project

### 2. Enable Firebase Services

**Authentication:**
- Navigate to Authentication → Sign-in method
- Enable Email/Password provider
- Click "Save"

**Realtime Database:**
- Navigate to Realtime Database
- Click "Create Database"
- Choose location (closest to your users)
- Start in "Production mode"
- Deploy security rules from `firebase-database-rules.json`

**Cloud Storage:**
- Navigate to Storage
- Click "Get Started"
- Choose same location as database
- Deploy security rules from `firebase-storage-rules.txt`

**Analytics:**
- Automatically enabled if you selected it during project creation
- No additional configuration needed

### 3. Get Firebase Configuration

1. Project Settings → General
2. Scroll to "Your apps"
3. Click "Web" icon (</>)
4. Register app: "Nexus Workspace"
5. Copy the firebaseConfig values
6. Add to your production environment variables

### 4. Deploy to Vercel

**Option A: Using Vercel CLI**

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

**Option B: Using Vercel Dashboard**

1. Go to [vercel.com](https://vercel.com)
2. Import your GitHub repository
3. Configure project:
   - Framework Preset: Next.js
   - Build Command: `npm run build`
   - Output Directory: `.next`
4. Add environment variables (from step 3 above)
5. Deploy

### 5. Deploy Firebase Rules

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize (if not already)
firebase init

# Select:
# - Realtime Database
# - Storage
# - Hosting (optional)

# Deploy rules
firebase deploy --only database
firebase deploy --only storage
```

### 6. Verify Deployment

- [ ] Test authentication (sign up, sign in, sign out)
- [ ] Test workspace creation
- [ ] Test task creation
- [ ] Test file upload
- [ ] Check real-time sync
- [ ] Verify analytics tracking
- [ ] Test on mobile devices
- [ ] Check performance (Lighthouse)

## Environment Variables for Different Platforms

### Vercel
Add in: Project Settings → Environment Variables

### Netlify
Add in: Site Settings → Build & Deploy → Environment

### Firebase Hosting
No environment variables needed (uses Firebase SDK)

## Security Checklist

- [ ] All Firebase rules deployed
- [ ] Environment variables secured
- [ ] API keys restricted (Firebase Console → API Keys)
- [ ] CORS configured if needed
- [ ] Rate limiting configured
- [ ] Monitoring enabled

## Post-Deployment

1. Monitor Firebase Console for errors
2. Check Vercel Analytics for performance
3. Review Firebase Analytics for user behavior
4. Set up alerts for critical errors
5. Monitor costs and usage

## Troubleshooting

**Issue: Environment variables not working**
- Solution: Rebuild and redeploy after adding variables

**Issue: Firebase connection error**
- Solution: Check API key restrictions and allowed domains

**Issue: CORS errors**
- Solution: Add your domain to Firebase authorized domains

**Issue: Real-time not working**
- Solution: Verify Database URL includes region

## Production URLs

After deployment, you'll have:
- **Production Site**: https://your-app.vercel.app
- **Firebase Console**: https://console.firebase.google.com/project/your-project-id
- **Vercel Dashboard**: https://vercel.com/your-username/your-app

## Cost Monitoring

**Firebase Free Tier Limits:**
- Authentication: 10K phone auth/month
- Realtime Database: 1GB storage, 10GB/month download
- Storage: 5GB storage, 1GB/day download
- Analytics: Unlimited

Monitor usage in Firebase Console to avoid unexpected charges.
