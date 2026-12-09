/* FDE Path Academy - site settings.
   Leave supabaseUrl and supabaseKey empty to run without login (progress stays in this browser).
   To switch on login: create a Supabase project, then paste its Project URL and publishable (anon) key here.
   Set mentor to true after deploying the "mentor" Edge Function and adding ONE secret:
   GEMINI_API_KEY, OPENAI_API_KEY or ANTHROPIC_API_KEY (see SETUP.md). Never put an AI key in this file. */
window.FDE_CONFIG = {
  api: false,            // true when this site runs inside the FDE Path Space (its own backend), or the Space URL
  supabaseUrl: "https://nabfqdqlenysxqgycyfc.supabase.co",
  supabaseKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5hYmZxZHFsZW55c3hxZ3ljeWZjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4MDcwNDcsImV4cCI6MjExMjM4MzA0N30.snwumUCZ9ZHy5OnID_lciU7vINDMJx5qJUklz9C19jE",
  mentor: false,
  mentorFunction: "mentor"
};
