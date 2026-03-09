import { createClient } from '@supabase/supabase-js'

// We are pasting the URL directly here to bypass the error
const supabaseUrl = 'https://vuoqpjolbeopkekgfxqn.supabase.co'

// PASTE YOUR LONG KEY INSIDE THE QUOTES BELOW
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ1b3Fwam9sYmVvcGtla2dmeHFuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAzMzc3NDMsImV4cCI6MjA4NTkxMzc0M30.qbmKlbWZtXEfi-u78gTWy_PjLeqqRk3UmkdnL_efPbE'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)