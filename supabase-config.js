/**
 * SUPABASE & EMAILJS CONFIGURATION
 */

// SUPABASE CREDENTIALS
const SUPABASE_DIRECT_URL = 'https://wthrxmjjknlylqgcccjt.supabase.co';
// On Netlify (or other hosted HTTPS origins), route through the /supabase/* proxy
// defined in netlify.toml so ISPs that block *.supabase.co cannot break form submissions.
const SUPABASE_URL =
    typeof window !== 'undefined' &&
    window.location.protocol.startsWith('http') &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1'
        ? `${window.location.origin}/supabase`
        : SUPABASE_DIRECT_URL;
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind0aHJ4bWpqa25seWxxZ2NjY2p0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUxMjA5NDIsImV4cCI6MjEwMDY5Njk0Mn0.C9trJA6OCFc_KCtGym93YynwwhAP7OHvpG8H5V_GmgY';

// EMAILJS CREDENTIALS (from emailjs.com dashboard)
const EMAILJS_PUBLIC_KEY = '_autwhQh1rEwukGN6';
const EMAILJS_SERVICE_ID = 'service_ekwmb8k';
const EMAILJS_TEMPLATE_ID = 'template_s7asvj5';

// Helper function to safely get initialized Supabase Client instance
function getSupabaseClient() {
    const supabaseLib = window.supabase;
    if (supabaseLib && typeof supabaseLib.createClient === 'function') {
        return supabaseLib.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    }
    return null;
}

// Global instances
var supabaseClient = null;
document.addEventListener('DOMContentLoaded', () => {
    supabaseClient = getSupabaseClient();
    
    // Auto initialize EmailJS if Public Key is set
    if (window.emailjs && typeof EMAILJS_PUBLIC_KEY !== 'undefined' && EMAILJS_PUBLIC_KEY !== 'YOUR_EMAILJS_PUBLIC_KEY') {
        emailjs.init(EMAILJS_PUBLIC_KEY);
    }
});
