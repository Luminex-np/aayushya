'use strict';
/* ================= Settings for the online version ================= */
/* Fill these in after creating your Supabase project (see README, "Going online").
   The anon key is meant to be public: your data is protected by the login and the access rules in supabase/schema.sql.
   Never put the service_role key here. */
window.AAYUSHYA_CONFIG = {
  supabaseUrl: '',        // e.g. 'https://abcdefghijkl.supabase.co'
  supabaseAnonKey: '',    // Project Settings > API > anon public key
  users: {
    aayush: { email: '' }   // the email you created in Supabase > Authentication > Users
  }
};
