NEXT SCALE - Supabase + Calendly

IMPORTANT BEFORE ACCEPTING REAL LEADS:
1. Publish an accurate privacy policy describing collection, storage, retention, contact purposes and Calendly.
2. Add spam protection and rate limiting for a production marketing campaign.
3. Verify Supabase RLS is enabled and there are no public SELECT policies for leads.
4. Confirm environment variables SUPABASE_URL and SUPABASE_SECRET_KEY are configured for production Functions.
5. Deploy via Netlify's Git-based build/deploy workflow, or Netlify CLI. A simple drag-and-drop upload of static files may NOT deploy Netlify Functions. Verify the function endpoint exists after deployment.
6. Submit a test lead and confirm a new row appears in Supabase. Remove test data afterwards.
7. Calendly booking status is NOT synchronized; booking_status remains pending until an additional webhook integration is implemented.

No Supabase secret key is included in this archive.
