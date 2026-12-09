# FDE Path Academy - switch on login and the AI tutor

The site works straight away with no setup: open index.html or upload the folder anywhere.
Without setup, progress is saved in your browser only and the AI tutor is off.

## 1. Create the Supabase project (5 minutes)
1. Go to supabase.com > New project. Name: fde-path-academy. Region: Mumbai (ap-south-1).
2. When it is ready: SQL Editor > New query > paste supabase/schema.sql > Run.
3. Authentication > URL Configuration: set Site URL to your website address
   (for example https://g5tech.in/fde/ or https://<you>.github.io/fde-path/).
4. Optional: Authentication > Providers > Google, to show "Continue with Google".

## 2. Connect the website
Open js/config.js and paste from Project Settings > API:
- supabaseUrl: the Project URL
- supabaseKey: the publishable (anon) key - this key is safe to put in a website.

## 3. Optional: the AI tutor on your own site
Works with ONE of these - use whichever key you have:
| Provider | Secret name | Get a key at | Default model |
|---|---|---|---|
| Google Gemini | GEMINI_API_KEY | aistudio.google.com | gemini-3.8-flash |
| OpenAI | OPENAI_API_KEY | platform.openai.com | gpt-6.2-sol |
| Anthropic Claude | ANTHROPIC_API_KEY | console.anthropic.com | claude-sonnet-5-5 |

1. Deploy supabase/functions/mentor (Edge Functions > Deploy, or `supabase functions deploy mentor`).
2. Edge Functions > Secrets: add your key with the name from the table. Never put the key in config.js or any website file.
3. Optional secrets: AI_PROVIDER (anthropic, openai or gemini - only needed if you add more than one key)
   and MENTOR_MODEL (any model name your provider offers, if you want a different one).
4. In js/config.js set mentor: true.
Each tutor reply, code review and AI-written lesson uses your provider's API credit.

## 4. Host it
Upload index.html, css/, js/ to GitHub Pages, Netlify or your own hosting.
