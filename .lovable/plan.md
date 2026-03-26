

# Supabase Database, Admin Login with 2FA Setup

## Overview
Supabase Cloud enable karke database setup karenge with authentication, admin role system, aur 2FA (Two-Factor Authentication) for admin login. Timezone Asia/Kolkata set hoga.

## Step-by-Step Plan

### Step 1: Enable Lovable Cloud (Supabase)
- Lovable Cloud activate karenge jo Supabase backend provide karega
- Database, Auth, aur Edge Functions automatically available ho jayenge

### Step 2: Database Schema Setup
Following tables create honge:

**profiles table** - User profile data store karne ke liye
- `id` (UUID, linked to auth.users)
- `full_name` (text)
- `phone` (text)
- `avatar_url` (text)
- `created_at` (timestamp with timezone, default Asia/Kolkata)

**user_roles table** - Roles separately store honge (security best practice)
- `id` (UUID)
- `user_id` (UUID, linked to auth.users)
- `role` (enum: admin, moderator, user)
- Unique constraint on (user_id, role)

**Security functions:**
- `has_role()` function - check karta hai user ka role (SECURITY DEFINER)
- Auto-create profile trigger on signup
- RLS policies on both tables

### Step 3: Admin Login with 2FA
- Login page me after email/password verify, check hoga ki user admin hai ya nahi
- Agar admin hai to OTP screen dikhegi (6-digit code via email)
- Edge function `send-admin-otp` banegi jo OTP generate karke email bhejegi
- Edge function `verify-admin-otp` banegi jo OTP verify karegi
- Admin OTP codes database me store honge with expiry (5 minutes)

**admin_otp_codes table:**
- `id` (UUID)
- `user_id` (UUID)
- `otp_code` (text, hashed)
- `expires_at` (timestamp)
- `used` (boolean)

### Step 4: Frontend Changes

**New files:**
- `src/integrations/supabase/client.ts` - Supabase client setup
- `src/integrations/supabase/types.ts` - Auto-generated types
- `src/contexts/AuthContext.tsx` - Auth state management
- `src/pages/AdminOTP.tsx` - 2FA OTP verification screen (premium 2026 look)
- `src/components/ProtectedRoute.tsx` - Route protection component

**Updated files:**
- `src/pages/Login.tsx` - Real Supabase auth integration, admin detection, redirect to OTP
- `src/pages/Signup.tsx` - Real Supabase signup
- `src/App.tsx` - AuthProvider wrap, protected routes, new OTP route
- `src/components/DashboardSidebar.tsx` - Logout with Supabase
- `src/components/AdminSidebar.tsx` - Logout with Supabase
- `src/components/PartnerSidebar.tsx` - Logout with Supabase

### Step 5: Timezone Setup
- Database me default timezone `Asia/Kolkata` set hoga via migration
- All timestamps IST me store honge

## Login Flow

```text
User opens /login
    |
    v
Enter email + password
    |
    v
Supabase Auth verifies credentials
    |
    +-- Regular user --> /dashboard
    |
    +-- Admin user --> /admin/verify-otp
                          |
                          v
                    OTP sent to email
                          |
                          v
                    Enter 6-digit OTP
                          |
                          v
                    OTP verified --> /admin
```

## Technical Details

### Database Migrations (3 migrations):
1. **Set timezone** + Create `app_role` enum + `profiles` table + trigger
2. **user_roles** table + `has_role()` function + RLS policies
3. **admin_otp_codes** table + RLS policies

### Edge Functions (2 functions):
1. `send-admin-otp` - Generate 6-digit OTP, hash it, store in DB, send via Supabase auth email
2. `verify-admin-otp` - Verify OTP against stored hash, mark as used

### Security:
- Roles are in a separate `user_roles` table (not in profiles) to prevent privilege escalation
- `has_role()` is SECURITY DEFINER to avoid RLS recursion
- OTP codes are hashed before storage
- OTP expires after 5 minutes
- Admin routes are protected both client-side and server-side

