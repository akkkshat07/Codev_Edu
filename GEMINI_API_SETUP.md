# Gemini API Key Setup Guide

To enable AI-powered teaching recommendations and analytics in the CODEV-EDU platform, you'll need to obtain a Google Gemini API key.

## How to get a Gemini API key

1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Sign in with your Google account
3. Click on "Get API key" in the top right corner or go to [API key management](https://aistudio.google.com/app/apikey)
4. Create a new API key and copy it

## Adding your API key to the application

### For Server (Backend)

1. Open the `.env` file in the `server` directory
2. Find the line that says: `GEMINI_API_KEY=YOUR_ACTUAL_API_KEY_HERE`
3. Replace `YOUR_ACTUAL_API_KEY_HERE` with your actual Gemini API key
4. Save the file
5. Restart the server

### Verifying your API key

After adding your API key and restarting the server, you can verify it's working by:

1. Log in to the teacher dashboard
2. Navigate to the Analytics tab
3. If the API key is working, you should see AI-powered teaching recommendations
4. If you see a warning message, double-check that your API key is valid and correctly added to the .env file

## Features that require the API key

- Teaching recommendations in the Analytics panel
- Student-specific improvement suggestions
- AI-powered code quality assessments
- Personalized learning path recommendations

## Troubleshooting

If you continue to experience issues with the API key:

1. Ensure your API key is active and not expired
2. Check for any console errors in the server logs
3. Verify that the `GEMINI_API_KEY` environment variable is being properly loaded
4. Make sure your account has access to the Gemini API (check usage quotas)