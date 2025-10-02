# Google Cloud Run Deployment Guide

This guide will help you deploy your Indian Wedding Invitation website to Google Cloud Run.

## Prerequisites

1. Google Cloud Platform account with billing enabled
2. Google Cloud CLI installed: https://cloud.google.com/sdk/docs/install
3. Firebase project set up (already configured in this app)
4. Docker installed locally (optional, for local testing)

## Step 1: Set Up Google Cloud Project

```bash
# Login to Google Cloud
gcloud auth login

# Create a new project or use existing one
gcloud projects create YOUR_PROJECT_ID --name="Wedding Invitation"

# Set the project as default
gcloud config set project YOUR_PROJECT_ID

# Enable required APIs
gcloud services enable run.googleapis.com
gcloud services enable containerregistry.googleapis.com
gcloud services enable cloudbuild.googleapis.com
```

## Step 2: Configure Environment Variables

Create a `.env.production` file with your secrets (this file should NOT be committed to git):

```env
# Firebase Configuration (same values you provided to Replit)
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_SERVICE_ACCOUNT={"type":"service_account",...entire JSON...}

# Session Configuration
SESSION_SECRET=your_random_session_secret_min_32_chars

# Use Firebase
USE_FIREBASE=true
NODE_ENV=production
```

## Step 3: Build and Deploy to Cloud Run

### Option A: Deploy directly from source (Recommended)

```bash
# Deploy directly from source code
gcloud run deploy wedding-invitation \
  --source . \
  --region us-central1 \
  --platform managed \
  --allow-unauthenticated \
  --set-env-vars NODE_ENV=production,USE_FIREBASE=true \
  --set-secrets FIREBASE_SERVICE_ACCOUNT=firebase-service-account:latest,\
SESSION_SECRET=session-secret:latest,\
VITE_FIREBASE_API_KEY=firebase-api-key:latest,\
VITE_FIREBASE_APP_ID=firebase-app-id:latest,\
VITE_FIREBASE_PROJECT_ID=firebase-project-id:latest,\
VITE_FIREBASE_AUTH_DOMAIN=firebase-auth-domain:latest,\
VITE_FIREBASE_STORAGE_BUCKET=firebase-storage-bucket:latest,\
VITE_FIREBASE_MESSAGING_SENDER_ID=firebase-messaging-sender-id:latest
```

**Note**: Before running the above command, you need to create secrets in Google Secret Manager:

```bash
# Create secrets in Google Secret Manager
echo -n "your_firebase_service_account_json" | gcloud secrets create firebase-service-account --data-file=-
echo -n "your_session_secret" | gcloud secrets create session-secret --data-file=-
echo -n "your_firebase_api_key" | gcloud secrets create firebase-api-key --data-file=-
echo -n "your_firebase_app_id" | gcloud secrets create firebase-app-id --data-file=-
echo -n "your_firebase_project_id" | gcloud secrets create firebase-project-id --data-file=-
echo -n "your_firebase_auth_domain" | gcloud secrets create firebase-auth-domain --data-file=-
echo -n "your_firebase_storage_bucket" | gcloud secrets create firebase-storage-bucket --data-file=-
echo -n "your_firebase_messaging_sender_id" | gcloud secrets create firebase-messaging-sender-id --data-file=-
```

### Option B: Build and push Docker image manually

```bash
# Build the Docker image
docker build -t gcr.io/YOUR_PROJECT_ID/wedding-invitation .

# Push to Google Container Registry
docker push gcr.io/YOUR_PROJECT_ID/wedding-invitation

# Deploy to Cloud Run
gcloud run deploy wedding-invitation \
  --image gcr.io/YOUR_PROJECT_ID/wedding-invitation \
  --region us-central1 \
  --platform managed \
  --allow-unauthenticated \
  --set-env-vars NODE_ENV=production,USE_FIREBASE=true \
  --set-secrets FIREBASE_SERVICE_ACCOUNT=firebase-service-account:latest
```

## Step 4: Configure Custom Domain (Optional)

```bash
# Map your custom domain
gcloud run domain-mappings create \
  --service wedding-invitation \
  --domain yourdomain.com \
  --region us-central1
```

Follow the instructions to add DNS records to your domain registrar.

## Step 5: Initialize Firebase Data

After deployment, access your application URL and:

1. The app will automatically create default admin users (groom/bride) in Firebase on first run
2. Login with credentials:
   - Groom: username "groom", password "groom123"
   - Bride: username "bride", password "bride123"
3. Start adding invitees from the admin dashboard

## Monitoring and Logs

```bash
# View logs
gcloud run services logs read wedding-invitation \
  --region us-central1 \
  --limit 100

# View service details
gcloud run services describe wedding-invitation \
  --region us-central1
```

## Cost Estimation

Cloud Run pricing (as of 2025):
- **Free tier**: 2 million requests/month, 360,000 GB-seconds compute
- **After free tier**: ~$0.000024 per request, ~$0.00001667 per GB-second
- **Expected cost for low-traffic wedding site**: $0-5/month

Firebase Firestore pricing:
- **Free tier**: 50K reads, 20K writes, 20K deletes per day, 1GB storage
- **After free tier**: $0.06 per 100K reads, $0.18 per 100K writes
- **Expected cost**: $0-2/month for typical wedding invitation usage

**Total estimated monthly cost**: $0-10 for a wedding invitation site with moderate traffic.

## Updating the Deployment

```bash
# Redeploy with the same command after making code changes
gcloud run deploy wedding-invitation \
  --source . \
  --region us-central1
```

## Troubleshooting

### Container fails to start
- Check logs: `gcloud run services logs read wedding-invitation --region us-central1`
- Verify all environment variables and secrets are set correctly
- Ensure Firebase service account JSON is valid

### Cannot access the site
- Verify `--allow-unauthenticated` flag was set during deployment
- Check Cloud Run service status: `gcloud run services list`

### Database connection issues
- Verify FIREBASE_SERVICE_ACCOUNT secret contains valid JSON
- Check Firebase project permissions in Firebase Console
- Ensure Firestore is enabled in your Firebase project

## Security Notes

1. **Never commit secrets**: Add `.env.production` to `.gitignore`
2. **Use Secret Manager**: Store all sensitive data in Google Secret Manager
3. **Review IAM permissions**: Ensure service account has minimal required permissions
4. **Enable authentication**: Consider adding Firebase Authentication for admin panel
5. **Regular updates**: Keep dependencies updated for security patches

## Support

For issues or questions:
- Cloud Run documentation: https://cloud.google.com/run/docs
- Firebase documentation: https://firebase.google.com/docs
- Google Cloud support: https://cloud.google.com/support
