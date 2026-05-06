<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/c9b5c770-fabe-45a2-9862-f53d27d0e003

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set API credentials in [.env.local](.env.local). Xiaomi MiMo is the default provider:
   `XIAOMI_API_KEY=your_api_key`
   `XIAOMI_BASE_URL=https://token-plan-cn.xiaomimimo.com/v1`
   `XIAOMI_MODEL=mimo-v2.5-pro`
3. Run the app:
   `npm run dev`
