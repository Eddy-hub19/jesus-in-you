// The standalone community project uses public client keys only.
export const COMMUNITY_URL = "https://nfzvnazymdxftwqwirja.supabase.co"
export const COMMUNITY_PROJECT = "nfzvnazymdxftwqwirja"
const PUBLISHABLE = "sb_publishable_l7-BBSs5tCws9YxsVRztwA_IR0G7c5P"
export const COMMUNITY_ENDPOINT = COMMUNITY_URL + "/functions/v1/community"
export const communityHeaders = () => ({ apikey:PUBLISHABLE, "Content-Type":"application/json" })
