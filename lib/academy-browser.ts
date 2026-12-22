"use client"
import {createClient} from "@supabase/supabase-js"
// The publishable key is intended for browser clients. RLS protects account data.
export const academyClient=()=>createClient(
 "https://dkfbkahisemwlzmyptvn.supabase.co",
 "sb_publishable_stFPHF5kjsjkgC9vG8qZ6w_5z5mOp9b",
 {auth:{persistSession:false,autoRefreshToken:true,detectSessionInUrl:false}}
)
