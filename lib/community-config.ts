// The standalone community project uses public client keys only.
export const COMMUNITY_URL = "https://nfzvnazymdxftwqwirja.supabase.co"
export const COMMUNITY_PROJECT = "nfzvnazymdxftwqwirja"
// Legacy anon JWT is used solely for Edge gateway JWT verification; no privileged key is shipped.
const ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5menZuYXp5bWR4ZnR3cXdpcmphIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgxMzcxMDQsImV4cCI6MjExMzcxMzEwNH0.rQgrQ_7KHlDzhfxA3_ayaolq704YTn89p1KMpyzbsT4"
const PUBLISHABLE = "sb_publishable_l7-BBSs5tCws9YxsVRztwA_IR0G7c5P"
export const COMMUNITY_ENDPOINT = COMMUNITY_URL + "/functions/v1/community"
export const communityHeaders = () => ({ apikey:PUBLISHABLE, Authorization:"Bearer "+ANON, "Content-Type":"application/json" })
