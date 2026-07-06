# CampusEvents - Internal Event Booking Portal

A full-stack university event booking system built with React, Supabase, Razorpay, and Gemini AI. Students can discover events, book tickets with QR codes, and chat with an AI assistant. Faculty can manage events and track analytics.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation and Setup](#installation-and-setup)
3. [Environment Variables](#environment-variables)
4. [Credential Setup — Micro Navigation Guides](#credential-setup--micro-navigation-guides)
   - [EmailJS Setup](#1-emailjs-setup)
   - [Supabase Setup](#2-supabase-setup)
   - [Razorpay Setup](#3-razorpay-setup)
   - [Gemini AI Setup](#4-gemini-ai-setup)
5. [EmailJS Templates Used in This Project](#emailjs-templates-used-in-this-project)
   - [Template 1 — General Notification / OTP](#template-1--general-notification--otp-vite_emailjs_template_notify)
   - [Template 2 — Booking Confirmation](#template-2--booking-confirmation-vite_emailjs_template_booking)
6. [Database Setup (Supabase)](#database-setup-supabase)
7. [Running the Project](#running-the-project)
8. [How to Use - Student Guide](#how-to-use---student-guide)
9. [How to Use - Faculty Guide](#how-to-use---faculty-guide)
10. [Project Structure](#project-structure)
11. [Complete Project Analysis](#complete-project-analysis)
    - [Architecture Overview](#architecture-overview)
    - [Authentication Flow](#authentication-flow)
    - [Booking Pipeline](#booking-pipeline)
    - [Service Layer Breakdown](#service-layer-breakdown)
    - [Database Schema](#database-schema)
    - [Security Model](#security-model)
12. [Tech Stack](#tech-stack)
13. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before you begin, make sure you have these installed on your computer:

| Tool | Version | Download Link |
|------|---------|---------------|
| Node.js | v18 or higher | [nodejs.org](https://nodejs.org) |
| npm | v9 or higher | Comes with Node.js |
| Git | Latest | [git-scm.com](https://git-scm.com) |
| VS Code | Latest (recommended) | [code.visualstudio.com](https://code.visualstudio.com) |

### Check if already installed

```bash
node --version    # Should show v18.x.x or higher
npm --version     # Should show 9.x.x or higher
git --version     # Should show git version 2.x.x
```

---

## Installation and Setup

### Step 1: Clone or Download the Project

```bash
git clone https://github.com/your-username/project-booking.git
cd project-booking
```

### Step 2: Install Dependencies

Open a terminal in the project folder and run:

```bash
npm install
```

This will install all required packages. Wait until it finishes (usually 1-2 minutes).

### Step 3: Install Additional Packages (if not already installed)

```bash
npm install @supabase/supabase-js @emailjs/browser @google/generative-ai qrcode leaflet react-leaflet
```

---

## Environment Variables

The project needs API keys to connect to external services. Create a file called `.env` in the root folder.

### Step 1: Create the .env file

- On Windows: right-click in project root, New, Text Document, rename to `.env`
- On Mac/Linux: run `touch .env`

### Step 2: Add your keys

Copy this into your `.env` file and replace the placeholder values:

```
# ── EmailJS Configuration ──────────────────────────────────────────
# Get these from https://dashboard.emailjs.com
VITE_EMAILJS_PUBLIC_KEY=your_emailjs_public_key
VITE_EMAILJS_SERVICE_ID=your_emailjs_service_id

# Template 1: General notification (to_name, message, event_name, to_email)
VITE_EMAILJS_TEMPLATE_NOTIFY=your_notification_template_id
# Template 2: Booking confirmation (to_name, event_name, event_date, venue, qty, total_paid, booking_id, to_email)
VITE_EMAILJS_TEMPLATE_BOOKING=your_booking_template_id

# ── Supabase Configuration ─────────────────────────────────────────
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# ── Razorpay Configuration ─────────────────────────────────────────
# Get from: https://dashboard.razorpay.com → Settings → API Keys
VITE_RAZORPAY_KEY_ID=rzp_test_your_key_here

# ── Gemini AI Configuration ───────────────────────────────────────
# Get from: https://aistudio.google.com/apikey
VITE_GEMINI_API_KEY=your_gemini_api_key
```

### Where to get each key

| Service | Where to Get | Free Tier |
|---------|-------------|-----------|
| EmailJS | dashboard.emailjs.com - Create account, Service, Template | 200 emails/month |
| Supabase | supabase.com - New Project, Settings, API | Free tier available |
| Razorpay | dashboard.razorpay.com - Settings, API Keys | Test mode free |
| Gemini AI | aistudio.google.com/apikey | Free tier available |

---

## Credential Setup — Micro Navigation Guides

Below are **click-by-click** instructions for obtaining every credential this project needs. Follow the section for each service.

---

### 1. EmailJS Setup

EmailJS is used for two purposes in this project:
- **Sending OTP verification codes** during signup (via the Notification template)
- **Sending booking confirmation emails** after a ticket is booked (via the Booking template)
- **Notifying attendees** when faculty sends event updates (via the Notification template)

#### Step 1: Create an EmailJS Account

1. Open your browser and go to **[https://www.emailjs.com](https://www.emailjs.com)**
2. Click **"Sign Up Free"** (top-right corner)
3. Register with your Google account or email/password
4. After signup, you will land on the **EmailJS Dashboard**

#### Step 2: Create an Email Service

1. In the left sidebar, click **"Email Services"**
2. Click the **"Add New Service"** button
3. Choose your email provider:
   - **Gmail** (recommended for testing) — click on the Gmail icon
   - Outlook, Yahoo, or Custom SMTP are also available
4. A dialog box appears:
   - **Name**: Enter `CampusEvents` (or any name you prefer)
   - **Service ID**: Auto-generated (e.g., `service_abc123`) — **copy this value**
   - Click **"Connect Account"** → sign in with your Gmail
5. Click **"Create Service"**
6. ✅ **Copy the Service ID** → paste as `VITE_EMAILJS_SERVICE_ID` in your `.env`

#### Step 3: Get Your Public Key

1. In the left sidebar, click **"Account"**
2. Scroll down to the **"API Keys"** section
3. You will see your **Public Key** (e.g., `0thxLYedUe-XQYpdT`)
4. ✅ **Copy the Public Key** → paste as `VITE_EMAILJS_PUBLIC_KEY` in your `.env`

#### Step 4: Create Template 1 — General Notification (for OTP & Updates)

1. In the left sidebar, click **"Email Templates"**
2. Click **"Create New Template"**
3. You will see a visual template editor. Set up:
   - **Template Name**: `General Notification`
   - **Subject**: `🎓 CampusEvents — {{event_name}}`
   - **To Email**: `{{to_email}}`
4. In the **Content** tab (HTML body), paste the HTML from the [Template 1 section below](#template-1--general-notification--otp-vite_emailjs_template_notify)
5. Click **"Save"**
6. Note the **Template ID** shown at the top (e.g., `template_rs6iw55`)
7. ✅ **Copy the Template ID** → paste as `VITE_EMAILJS_TEMPLATE_NOTIFY` in your `.env`

#### Step 5: Create Template 2 — Booking Confirmation

1. Still in **"Email Templates"**, click **"Create New Template"** again
2. Set up:
   - **Template Name**: `Booking Confirmation`
   - **Subject**: `🎫 Booking Confirmed — {{event_name}}`
   - **To Email**: `{{to_email}}`
3. In the **Content** tab (HTML body), paste the HTML from the [Template 2 section below](#template-2--booking-confirmation-vite_emailjs_template_booking)
4. Click **"Save"**
5. Note the **Template ID** shown at the top (e.g., `template_j10x50j`)
6. ✅ **Copy the Template ID** → paste as `VITE_EMAILJS_TEMPLATE_BOOKING` in your `.env`

#### Step 6: Test Your Templates

1. In the template editor, click **"Test It"** (top-right)
2. Fill in the test variables (e.g., `to_name` = `John`, `to_email` = your email)
3. Click **"Send Test"**
4. Check your inbox — you should receive the formatted email

#### Summary — EmailJS .env Values

| `.env` Variable | Where to Find It |
|-----------------|------------------|
| `VITE_EMAILJS_PUBLIC_KEY` | Account → API Keys → Public Key |
| `VITE_EMAILJS_SERVICE_ID` | Email Services → Your service → Service ID |
| `VITE_EMAILJS_TEMPLATE_NOTIFY` | Email Templates → General Notification → Template ID |
| `VITE_EMAILJS_TEMPLATE_BOOKING` | Email Templates → Booking Confirmation → Template ID |

---

### 2. Supabase Setup

Supabase provides the **PostgreSQL database**, **authentication**, and **Row-Level Security** for the entire application.

#### Step 1: Create a Supabase Account

1. Open **[https://supabase.com](https://supabase.com)**
2. Click **"Start your project"** (top-right)
3. Sign in with **GitHub** (recommended) or email
4. You will land on the **Supabase Dashboard**

#### Step 2: Create a New Project

1. Click **"New Project"** (green button)
2. Fill in:
   - **Organization**: Select your org (or create one)
   - **Name**: `campus-events`
   - **Database Password**: Generate or type a strong password → **save this somewhere safe!**
   - **Region**: Choose the closest region to you (e.g., `South Asia (Mumbai)`)
3. Click **"Create new project"**
4. Wait approximately **2 minutes** for the project to initialize

#### Step 3: Get Your API Keys

1. In the left sidebar, click **⚙️ Project Settings** (the gear icon at the bottom)
2. Click **"API"** under the **Configuration** section
3. You will see two important values:
   - **Project URL**: e.g., `https://eqyqdgponwkagikltvtl.supabase.co`
   - **anon / public key**: e.g., `eyJhbGciOiJIUzI1NiIs...` (a long JWT string)
4. ✅ **Copy Project URL** → paste as `VITE_SUPABASE_URL` in your `.env`
5. ✅ **Copy anon/public key** → paste as `VITE_SUPABASE_ANON_KEY` in your `.env`

> ⚠️ **Important**: Never use the `service_role` key in frontend code. Only use the `anon` key.

#### Step 4: Run the Database Schema

1. In the left sidebar, click **"SQL Editor"** (the code icon)
2. Click **"New query"**
3. Open the file `supabase/schema.sql` from your project folder
4. **Copy the entire contents** and paste into the SQL Editor
5. Click **"Run"** (or press `Ctrl+Enter`)
6. You should see ✅ Success messages

This creates:
- `profiles` table (user accounts)
- `events` table (6 pre-loaded events)
- `bookings` table (ticket reservations)
- Row-Level Security policies
- Auto-signup trigger

#### Step 5: Create the Ticket Decrement Function

In the same SQL Editor, click **"New query"** and run:

```sql
CREATE OR REPLACE FUNCTION decrement_tickets(event_id UUID, amount INT)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  UPDATE events
  SET available_tickets = GREATEST(0, available_tickets - amount)
  WHERE id = event_id;
END;
$$;
```

#### Step 6: Turn OFF Email Confirmation

1. In the left sidebar, click **"Authentication"** (the person icon)
2. Click **"Providers"** tab at the top
3. Click on **"Email"** to expand it
4. Find **"Confirm email"** toggle → **Turn it OFF**
5. Click **"Save"**

> **Why?** This app uses custom EmailJS OTP verification, not Supabase's built-in email confirmation.

#### Step 7: Verify Setup

Run this in the SQL Editor to check everything is working:

```sql
-- Check seeded events
SELECT id, title, category, price, available_tickets FROM public.events ORDER BY date;

-- Check RLS policies
SELECT tablename, policyname, cmd FROM pg_policies WHERE schemaname = 'public' ORDER BY tablename;
```

You should see 6 events and multiple RLS policies listed.

#### Summary — Supabase .env Values

| `.env` Variable | Where to Find It |
|-----------------|------------------|
| `VITE_SUPABASE_URL` | Project Settings → API → Project URL |
| `VITE_SUPABASE_ANON_KEY` | Project Settings → API → `anon` `public` key |

---

### 3. Razorpay Setup

Razorpay handles **paid event ticket payments**. This project uses a **simulated payment modal** for demo/test purposes, but the Razorpay Key ID is still used for configuration.

#### Step 1: Create a Razorpay Account

1. Open **[https://razorpay.com](https://razorpay.com)**
2. Click **"Sign Up"** (top-right)
3. Register with your email, phone number, and business details
4. For testing, you can select **"Not yet registered"** as business type
5. After verification, you will land on the **Razorpay Dashboard**

#### Step 2: Activate Test Mode

1. In the top-right corner of the dashboard, you will see a toggle: **Test Mode / Live Mode**
2. Make sure **"Test Mode"** is selected (the toggle should show **"Test"** highlighted in orange)
3. In test mode, no real money is charged

#### Step 3: Generate API Keys

1. In the left sidebar, click **"Account & Settings"** (gear icon)
2. Click **"API Keys"** under the **Website and app settings** section
3. Click **"Generate Key"** (or "Regenerate Key" if you already have one)
4. A dialog will show:
   - **Key Id**: e.g., `rzp_test_Sl0qkeKJRBommA` — this is your public key
   - **Key Secret**: e.g., `xyz123...` — this is your private key (NOT needed for frontend)
5. ✅ **Copy the Key Id** → paste as `VITE_RAZORPAY_KEY_ID` in your `.env`

> ⚠️ **Note**: You only need the **Key Id** (public key). The Key Secret is for server-side use only and is NOT required for this frontend-only project.

#### Step 4: Test Payment Flow

1. Run the project (`npm run dev`)
2. Book a paid event (e.g., CodeStorm — ₹100)
3. The project uses a **simulated payment modal** — enter any card number
4. The payment will always succeed in test mode

#### Summary — Razorpay .env Values

| `.env` Variable | Where to Find It |
|-----------------|------------------|
| `VITE_RAZORPAY_KEY_ID` | Account & Settings → API Keys → Key Id |

---

### 4. Gemini AI Setup

Google Gemini AI powers the **CampusBot** chatbot that helps students discover events, ask about booking policies, and get instant answers.

#### Step 1: Get a Google AI API Key

1. Open **[https://aistudio.google.com/apikey](https://aistudio.google.com/apikey)**
2. Sign in with your **Google account**
3. Click **"Create API Key"**
4. Select a Google Cloud project (or let it create one for you)
5. Your API Key will be displayed (e.g., `AIzaSyBaSksXEfDgCW-4k24fYRogSUP2CpWXIFE`)
6. ✅ **Copy the API Key** → paste as `VITE_GEMINI_API_KEY` in your `.env`

#### Step 2: Verify the Key Works

1. Run the project (`npm run dev`)
2. Log in as a student
3. Click the **blue chat bubble** (bottom-right corner)
4. Type: `What events are happening?`
5. CampusBot should respond with the list of events

#### Model Used

This project uses the **`gemini-2.0-flash`** model, which is:
- Fast and lightweight
- Available on the free tier
- Supports chat/conversation context

#### Free Tier Limits

| Limit | Amount |
|-------|--------|
| Requests per minute | 15 |
| Requests per day | 1,500 |
| Tokens per minute | 1,000,000 |

#### Summary — Gemini AI .env Values

| `.env` Variable | Where to Find It |
|-----------------|------------------|
| `VITE_GEMINI_API_KEY` | Google AI Studio → API Keys → Your key |

---

## EmailJS Templates Used in This Project

This project uses **two EmailJS templates**. Below are the exact HTML templates you should paste into your EmailJS dashboard when creating each template.

---

### Template 1 — General Notification / OTP (`VITE_EMAILJS_TEMPLATE_NOTIFY`)

**Used for:**
- Sending **OTP verification codes** during student signup (`LoginPage.jsx`)
- Sending **event update notifications** to attendees by faculty (`FacultyDashboardPage.jsx`)

**Template Variables:**

| Variable | Description | Example Value |
|----------|-------------|---------------|
| `{{to_name}}` | Recipient's full name | `Pavan Kumar` |
| `{{to_email}}` | Recipient's email address | `pavan@gmail.com` |
| `{{event_name}}` | Event title or context heading | `CampusEvents Account Verification` |
| `{{message}}` | Main message body (supports line breaks) | `Your verification code is: 482917` |

**EmailJS Settings:**
- **Subject**: `🎓 CampusEvents — {{event_name}}`
- **To Email**: `{{to_email}}`

**HTML Template — Copy and paste this into the EmailJS Content editor:**

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0; padding:0; background-color:#f0f4f8; font-family:'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f0f4f8; padding:40px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 4px 24px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%); padding:32px 40px; text-align:center;">
              <h1 style="margin:0; font-size:24px; color:#ffffff; letter-spacing:0.5px;">🎓 CampusEvents</h1>
              <p style="margin:8px 0 0; font-size:14px; color:#94a3b8;">Internal Event Booking Portal</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px;">
              <p style="font-size:16px; color:#334155; margin:0 0 16px;">Hello <strong>{{to_name}}</strong>,</p>

              <!-- Event / Context -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
                <tr>
                  <td style="background-color:#f1f5f9; border-left:4px solid #3b82f6; padding:16px 20px; border-radius:0 8px 8px 0;">
                    <p style="margin:0; font-size:13px; color:#64748b; text-transform:uppercase; letter-spacing:0.5px;">Regarding</p>
                    <p style="margin:4px 0 0; font-size:16px; color:#0f172a; font-weight:600;">{{event_name}}</p>
                  </td>
                </tr>
              </table>

              <!-- Message -->
              <div style="font-size:15px; color:#475569; line-height:1.7; white-space:pre-line; background-color:#fafbfc; padding:20px; border-radius:8px; border:1px solid #e2e8f0;">
                {{message}}
              </div>

              <hr style="border:none; border-top:1px solid #e2e8f0; margin:32px 0;" />

              <p style="font-size:13px; color:#94a3b8; text-align:center; margin:0;">
                This is an automated message from CampusEvents.<br/>
                Please do not reply to this email.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#f8fafc; padding:20px 40px; text-align:center; border-top:1px solid #e2e8f0;">
              <p style="margin:0; font-size:12px; color:#94a3b8;">
                © 2025 CampusEvents · University Internal Portal
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
```

**How it is called in code:**

```js
// LoginPage.jsx — OTP verification
await sendNotification({
  toEmail:   'student@email.com',
  toName:    'Pavan Kumar',
  eventName: 'CampusEvents Account Verification',
  message:   'Your verification code is: 482917\n\nThis code expires in 10 minutes. Do not share it with anyone.',
});

// FacultyDashboardPage.jsx — Event update notification
await sendNotification({
  toEmail:   'attendee@email.com',
  toName:    'Alex Johnson',
  eventName: 'CodeStorm: Competitive Coding Challenge',
  message:   'Important update regarding CodeStorm on June 15, 2025 at Advanced Computing Lab. Please check your campus portal.',
});
```

---

### Template 2 — Booking Confirmation (`VITE_EMAILJS_TEMPLATE_BOOKING`)

**Used for:**
- Sending **digital ticket confirmation emails** after a student successfully books tickets (`BookTicketsPage.jsx`)

**Template Variables:**

| Variable | Description | Example Value |
|----------|-------------|---------------|
| `{{to_name}}` | Recipient's full name | `Pavan Kumar` |
| `{{to_email}}` | Recipient's email address | `pavan@gmail.com` |
| `{{event_name}}` | Event title | `CodeStorm: Competitive Coding Challenge` |
| `{{event_date}}` | Formatted event date | `Sunday, June 15, 2025` |
| `{{venue}}` | Venue name | `Advanced Computing Lab, CSE Block` |
| `{{qty}}` | Number of tickets booked | `2` |
| `{{total_paid}}` | Total amount (or "Free") | `₹200` or `Free` |
| `{{booking_id}}` | Unique booking reference ID | `BK-1720291200000` |

**EmailJS Settings:**
- **Subject**: `🎫 Booking Confirmed — {{event_name}}`
- **To Email**: `{{to_email}}`

**HTML Template — Copy and paste this into the EmailJS Content editor:**

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0; padding:0; background-color:#f0f4f8; font-family:'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f0f4f8; padding:40px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 4px 24px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%); padding:32px 40px; text-align:center;">
              <h1 style="margin:0; font-size:24px; color:#ffffff; letter-spacing:0.5px;">🎫 Booking Confirmed!</h1>
              <p style="margin:8px 0 0; font-size:14px; color:#94a3b8;">CampusEvents — Internal Event Booking Portal</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px;">
              <p style="font-size:16px; color:#334155; margin:0 0 24px;">
                Hello <strong>{{to_name}}</strong>, your booking is confirmed! 🎉
              </p>

              <!-- Event Details Card -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8fafc; border-radius:12px; border:1px solid #e2e8f0; overflow:hidden; margin-bottom:24px;">
                <tr>
                  <td style="background: linear-gradient(135deg, #3b82f6, #8b5cf6); padding:16px 20px;">
                    <p style="margin:0; font-size:18px; font-weight:700; color:#ffffff;">{{event_name}}</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:20px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="padding:8px 0; border-bottom:1px solid #e2e8f0;">
                          <span style="font-size:13px; color:#64748b;">📅 Date</span><br/>
                          <span style="font-size:15px; color:#0f172a; font-weight:600;">{{event_date}}</span>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:8px 0; border-bottom:1px solid #e2e8f0;">
                          <span style="font-size:13px; color:#64748b;">📍 Venue</span><br/>
                          <span style="font-size:15px; color:#0f172a; font-weight:600;">{{venue}}</span>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:8px 0; border-bottom:1px solid #e2e8f0;">
                          <span style="font-size:13px; color:#64748b;">🎟️ Tickets</span><br/>
                          <span style="font-size:15px; color:#0f172a; font-weight:600;">{{qty}}</span>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:8px 0; border-bottom:1px solid #e2e8f0;">
                          <span style="font-size:13px; color:#64748b;">💰 Total Paid</span><br/>
                          <span style="font-size:15px; color:#0f172a; font-weight:700;">{{total_paid}}</span>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:8px 0;">
                          <span style="font-size:13px; color:#64748b;">🔖 Booking ID</span><br/>
                          <span style="font-size:15px; color:#3b82f6; font-weight:600; font-family:monospace;">{{booking_id}}</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Instructions -->
              <div style="background-color:#f0fdf4; border:1px solid #bbf7d0; border-radius:8px; padding:16px 20px; margin-bottom:24px;">
                <p style="margin:0 0 8px; font-size:14px; font-weight:600; color:#166534;">📱 What to do next:</p>
                <ul style="margin:0; padding-left:20px; font-size:14px; color:#15803d; line-height:1.8;">
                  <li>Open the app and go to <strong>"My Tickets"</strong></li>
                  <li>Show your <strong>QR code</strong> at the venue entrance</li>
                  <li>Arrive <strong>15 minutes early</strong> for check-in</li>
                </ul>
              </div>

              <hr style="border:none; border-top:1px solid #e2e8f0; margin:32px 0;" />

              <p style="font-size:13px; color:#94a3b8; text-align:center; margin:0;">
                This is an automated confirmation from CampusEvents.<br/>
                For support, contact the IT Support Helpdesk.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#f8fafc; padding:20px 40px; text-align:center; border-top:1px solid #e2e8f0;">
              <p style="margin:0; font-size:12px; color:#94a3b8;">
                © 2025 CampusEvents · University Internal Portal
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
```

**How it is called in code:**

```js
// BookTicketsPage.jsx — After successful booking
sendBookingConfirmation({
  toEmail:   'student@email.com',
  toName:    'Pavan Kumar',
  eventName: 'CodeStorm: Competitive Coding Challenge',
  eventDate: 'Sunday, June 15, 2025',
  venue:     'Advanced Computing Lab, CSE Block',
  qty:       2,
  total:     200,      // ₹200 → sent as "₹200" | 0 → sent as "Free"
  bookingId: 'BK-1720291200000',
});
```

---

## Database Setup (Supabase)

### Step 1: Create a Supabase Project

1. Go to supabase.com and create an account
2. Click "New Project"
3. Name it `campus-events`
4. Set a database password (save it somewhere safe!)
5. Choose the region closest to you
6. Click "Create new project" and wait about 2 minutes

### Step 2: Run the Database Schema

1. In your Supabase dashboard, click "SQL Editor" (left sidebar)
2. Click "New query"
3. Open the file `supabase/schema.sql` from your project folder
4. Copy the entire contents and paste into the SQL Editor
5. Click "Run" (or press Ctrl+Enter)
6. You should see Success messages

This creates:
- `profiles` table (user accounts)
- `events` table (6 pre-loaded events)
- `bookings` table (ticket reservations)
- Security policies (Row Level Security)
- Auto-signup trigger

### Step 3: Create the Ticket Decrement Function

In the same SQL Editor, run this query:

```sql
CREATE OR REPLACE FUNCTION decrement_tickets(event_id UUID, amount INT)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  UPDATE events
  SET available_tickets = GREATEST(0, available_tickets - amount)
  WHERE id = event_id;
END;
$$;
```

### Step 4: Turn OFF Email Confirmation

1. Go to Authentication, Providers, Email
2. Turn OFF "Confirm email"
3. Click Save

**Important:** Our app uses custom EmailJS OTP verification, not Supabase built-in email.

### Step 5: Copy Your API Keys

1. Go to Settings, API
2. Copy the Project URL and paste as `VITE_SUPABASE_URL` in `.env`
3. Copy the anon/public key and paste as `VITE_SUPABASE_ANON_KEY` in `.env`

---

## Running the Project

### Start the Development Server

```bash
npm run dev
```

You should see:

```
VITE v8.x.x  ready in 500ms

  Local:   http://localhost:5173/
  Network: http://192.168.x.x:5173/
```

### Open in Browser

Open http://localhost:5173 in your browser (Chrome recommended).

**First time loading?** It may take 5-10 seconds because Supabase free tier server needs to "wake up". You will see a loading screen with a message about this.

---

## How to Use - Student Guide

### Step 1: Create Your Account

1. Open the app and you will see the Login Page
2. Click the "Sign Up" tab
3. Fill in the form:
   - Full Name: Your name (e.g., "Pavan Kumar")
   - Email: Your email address (must be real, you will get an OTP!)
   - Password: At least 6 characters
   - Confirm Password: Same as above
   - Department: Select your department
4. Click "Create Account"

### Step 2: Verify Your Email

1. After signing up, you will see the OTP Verification Screen
2. Check your email inbox for a 6-digit code
3. Type the code into the 6 boxes (you can also paste it!)
4. Click "Verify and Continue"
5. You will be automatically logged in and taken to the Explore page

### Step 3: Browse Events

1. On the Explore page, you will see all available events
2. Use the search bar to find events by name
3. Use category filters (Technology, Workshop, Cultural, etc.)
4. Use the department dropdown to filter by department
5. Each event card shows:
   - Event name, date, venue
   - Price (or "Free")
   - Available tickets count
   - A colored category badge

### Step 4: View Event Details

1. Click on any event card
2. You will see the full event page with:
   - Hero banner with event name
   - Date, time, venue info cards
   - Description of the event
   - Interactive map showing the venue location
   - Availability bar (shows how many tickets are left)
   - "Book Tickets" button

### Step 5: Book Tickets

1. Click "Book Tickets" on the event detail page
2. Fill in the booking form:
   - Full Name: Your name
   - Email: Your email (confirmation will be sent here)
   - Phone Number: 10-digit mobile number
   - Student/Staff ID: Your university ID
3. Select Quantity (1-5 tickets)
4. Review the Order Summary on the right (includes a mini map!)
5. For Free Events: Click "Confirm Booking" and done!
6. For Paid Events:
   - Click "Pay and Book"
   - A payment window will pop up
   - Enter any card number and details (test mode)
   - After payment, booking is confirmed

### Step 6: Get Your Digital Ticket

1. After booking, you will see the Booking Confirmed page
2. Your Digital Ticket is displayed with:
   - Event name, date, venue
   - Your name and booking ID
   - A QR Code (can be scanned at the venue entrance)
3. Click "Download Ticket" to save or print it

### Step 7: View Your Bookings

1. Click "My Tickets" in the navigation bar
2. See all your past and upcoming bookings
3. Each ticket shows event details and booking status

### Step 8: Chat with CampusBot

1. Look for the blue chat bubble in the bottom-right corner
2. Click it to open CampusBot
3. You can ask questions like:
   - "What events are happening this week?"
   - "How do I book a ticket?"
   - "Can I get a refund?"
   - "Tell me about CodeStorm"
4. CampusBot knows all the events and policies!

### Step 9: Sign Out

1. Click the "Sign Out" button in the top-right corner
2. You will be redirected to the login page

---

## How to Use - Faculty Guide

### Step 1: Sign In as Faculty

1. On the Login page, click the "Faculty" tab
2. Enter your faculty email and password
3. Click "Sign In"
4. You will be redirected to the Faculty Dashboard

### Step 2: View Dashboard Analytics

The dashboard shows 4 stat cards at the top:

| Card | What It Shows |
|------|--------------|
| Total Events | Number of events you have created |
| Tickets Sold | Total tickets sold across all events |
| Total Revenue | Total money earned from paid events |
| Avg Occupancy | Average percentage of seats filled |

Below that:
- Donut Chart shows booking distribution across events
- Quick Stats shows progress bars for each event occupancy

### Step 3: Manage Events

The Event Management Table at the bottom shows all events with:
- Event name and department
- Date
- Category badge
- Ticket progress (sold/total)
- Revenue
- Status (Open / Limited / Sold Out)

**Filter Events:** Use the tabs - All, Active, Sold Out

**Create a New Event:**
1. Click the "Create Event" button (top right)
2. Fill in the form: Title, Department, Category, Date, Time, Venue, Ticket Price, Total Tickets, Description
3. Check "Featured" if you want to highlight it
4. Click "Create Event"
5. Toast notification confirms success

**Edit an Event:**
1. Find the event in the table
2. Click the edit (pencil) icon
3. Modify any fields
4. Click "Save Changes"

**Delete an Event:**
1. Click the delete (trash) icon
2. A confirmation dialog will appear
3. Click "Confirm Delete"
4. Warning: This cannot be undone!

### Step 4: Notify Attendees

1. Find an event with bookings in the table
2. Click the bell (notification) icon
3. An email notification will be sent to ALL attendees of that event
4. Toast shows how many attendees were notified

---

## Project Structure

```
project-booking/
  index.html            -- Main HTML file (fonts, Leaflet CSS)
  .env                  -- API keys (DO NOT share!)
  package.json          -- Dependencies and scripts
  vite.config.js        -- Build configuration

  supabase/
    schema.sql          -- Database tables, policies, seed data

  src/
    main.jsx            -- App entry point
    App.jsx             -- Routes and layout
    index.css           -- Global styles (design tokens)

    lib/
      supabase.js       -- Supabase client connection

    context/
      AuthContext.jsx   -- Login/logout state management

    data/
      events.js         -- Event data + categories

    services/
      emailService.js      -- Send OTP and confirmation emails
      bookingService.js    -- Save bookings to database
      eventService.js      -- CRUD operations for events
      paymentService.js    -- Payment processing
      chatbotService.js    -- Gemini AI chatbot

    components/
      Navbar/              -- Top navigation bar
      Footer/              -- Page footer
      EventCard/           -- Event card for listing
      VenueMap/            -- Interactive Leaflet map
      DigitalTicket/       -- QR code ticket card
      Chatbot/             -- AI chatbot widget
      PaymentModal/        -- Simulated payment gateway
      ProtectedRoute/      -- Auth guard for routes
      EventFormModal/      -- Create/Edit event form
      ConfirmModal/        -- Delete confirmation dialog
      MobileNav/           -- Mobile bottom navigation

    pages/
      LoginPage/             -- Sign Up + OTP + Sign In
      ExplorePage/           -- Browse all events
      EventDetailPage/       -- Full event info + map
      BookTicketsPage/       -- Booking form + payment
      BookingConfirmedPage/  -- Digital ticket with QR
      MyTicketsPage/         -- User booking history
      FacultyDashboardPage/  -- Admin analytics + CRUD
```

---

## Complete Project Analysis

### Architecture Overview

CampusEvents follows a **client-side SPA architecture** with a service-layer pattern:

```
┌─────────────────────────────────────────────────┐
│                    Browser                       │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │  Pages    │→ │Components│→ │  Styles  │      │
│  └────┬─────┘  └──────────┘  └──────────┘      │
│       │                                          │
│  ┌────▼──────────────────────────────────┐      │
│  │          Service Layer                 │      │
│  │  ┌────────┐ ┌────────┐ ┌────────────┐│      │
│  │  │emailSvc│ │bookSvc │ │ paymentSvc ││      │
│  │  └───┬────┘ └───┬────┘ └─────┬──────┘│      │
│  │  ┌───┴────┐ ┌───┴────┐ ┌────┴───────┐│      │
│  │  │eventSvc│ │chatSvc │ │ AuthContext ││      │
│  │  └────────┘ └────────┘ └────────────┘│      │
│  └──────────────────┬───────────────────┘      │
│                      │                           │
└──────────────────────┼───────────────────────────┘
                       │
    ┌──────────────────┼──────────────────┐
    │                  │                   │
    ▼                  ▼                   ▼
┌────────┐      ┌──────────┐       ┌──────────┐
│Supabase│      │ EmailJS  │       │ Gemini AI│
│  (DB)  │      │ (Email)  │       │(Chatbot) │
└────────┘      └──────────┘       └──────────┘
```

| Layer | Technology | Role |
|-------|-----------|------|
| **View Layer** | React 19 + React Router v7 | Pages, components, routing |
| **State Management** | React Context (AuthContext) | User session, login/logout |
| **Service Layer** | 5 service modules | API calls, business logic |
| **Backend** | Supabase (hosted PostgreSQL) | Database, auth, RLS |
| **External APIs** | EmailJS, Gemini AI | Email delivery, chatbot |
| **Build Tool** | Vite 8 | Dev server, HMR, bundling |

### Authentication Flow

```
Student Signup:
  1. User fills signup form
  2. supabase.auth.signUp() creates auth.users row
  3. DB trigger auto-creates profiles row
  4. OTP generated client-side → sent via EmailJS (Notification template)
  5. User enters OTP → verified client-side
  6. AuthContext.login() sets user state → navigates to /explore

Faculty Login:
  1. Faculty enters email + password
  2. supabase.auth.signInWithPassword()
  3. Profile fetched → role checked
  4. If role === 'faculty' → navigates to /faculty dashboard

Session Restoration:
  1. On app mount, AuthContext calls supabase.auth.getSession()
  2. With 8-second timeout (handles Supabase cold starts)
  3. If session exists → fetch profile → set user state
  4. onAuthStateChange listener handles token refresh
```

### Booking Pipeline

```
Step 1: Form Submission
  → User fills name, email, phone, student ID, quantity

Step 2: Payment (if price > 0)
  → paymentService.initiatePayment() dispatches custom event
  → PaymentModal component catches event, shows simulated gateway
  → User enters card details → always succeeds in test mode
  → Resolves with generated payment ID

Step 3: Database Write
  → bookingService.createBooking() inserts into bookings table
  → Then calls decrement_tickets RPC to reduce available_tickets
  → Fallback: manual update if RPC fails

Step 4: Email Confirmation
  → emailService.sendBookingConfirmation() fires (non-blocking)
  → Uses Booking Confirmation template with event details

Step 5: Navigation
  → App.jsx stores booking in state (lastBooking)
  → Navigates to /booking-confirmed
  → BookingConfirmedPage renders DigitalTicket with QR code
```

### Service Layer Breakdown

| Service | File | Purpose | External Dependency |
|---------|------|---------|-------------------|
| **emailService** | `src/services/emailService.js` | Send OTP codes, booking confirmations, event notifications | EmailJS |
| **bookingService** | `src/services/bookingService.js` | Create bookings, decrement tickets, fetch user bookings | Supabase |
| **eventService** | `src/services/eventService.js` | CRUD events, dashboard stats, events with booking aggregates | Supabase |
| **paymentService** | `src/services/paymentService.js` | Simulated payment modal (generates fake Razorpay-style IDs) | None (self-contained) |
| **chatbotService** | `src/services/chatbotService.js` | Gemini AI chat with event context, session management | Google Generative AI |

### Database Schema

**Three tables** with Row-Level Security:

#### `profiles` table
| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Links to auth.users |
| name | TEXT | Full name |
| email | TEXT | Email address |
| role | TEXT | `student` or `faculty` |
| department | TEXT | Department name |
| verified | BOOLEAN | OTP verification status |
| avatar_url | TEXT | Profile picture URL |
| created_at | TIMESTAMPTZ | Account creation time |

#### `events` table
| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Auto-generated |
| title | TEXT | Event name |
| department | TEXT | Organizing department |
| category | TEXT | Technology / Workshop / Cultural / etc. |
| date | TIMESTAMPTZ | Event date |
| time | TEXT | Display time string |
| venue | TEXT | Venue name |
| venue_lat / venue_lng | FLOAT | Map coordinates |
| price | NUMERIC | Ticket price (0 = free) |
| total_tickets | INT | Total capacity |
| available_tickets | INT | Remaining tickets |
| description | TEXT | Full description |
| tags | TEXT[] | Array of tags |
| organizer_id | UUID (FK) | Faculty who created it |
| featured | BOOLEAN | Show on featured section |
| status | TEXT | `active` / `sold-out` / `cancelled` |

#### `bookings` table
| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Auto-generated |
| user_id | UUID (FK) | Booking student |
| event_id | UUID (FK) | Booked event |
| full_name | TEXT | Attendee name |
| email | TEXT | Attendee email |
| phone | TEXT | Phone number |
| student_id | TEXT | University ID |
| qty | INT | Number of tickets |
| total_price | NUMERIC | Amount paid |
| status | TEXT | `confirmed` / `cancelled` / `pending` |
| qr_code_data | TEXT | JSON data encoded in QR |
| payment_id | TEXT | Razorpay-style payment ID |

### Security Model

**Row-Level Security (RLS)** is enabled on all three tables:

| Table | Policy | Rule |
|-------|--------|------|
| profiles | SELECT | Any authenticated user can read all profiles |
| profiles | UPDATE | Users can only update their own profile |
| profiles | INSERT | Allowed via trigger (SECURITY DEFINER) |
| events | SELECT | Any authenticated user can read all events |
| events | INSERT | Only faculty role can create events |
| events | UPDATE | Faculty can only update their own events |
| events | DELETE | Faculty can only delete their own events |
| bookings | SELECT (own) | Students can read their own bookings |
| bookings | SELECT (faculty) | Faculty can read ALL bookings (for analytics) |
| bookings | INSERT | Users can create bookings for themselves |
| bookings | UPDATE | Users can update (cancel) their own bookings |

---

## Tech Stack

| Technology | Purpose |
|-----------|---------| 
| React 19 | Frontend UI framework |
| Vite 8 | Fast build tool and dev server |
| React Router v7 | Page navigation |
| Supabase | Database + Authentication |
| EmailJS | Email notifications (OTP, booking confirmation) |
| Razorpay | Payment processing (simulated in test mode) |
| react-leaflet | Interactive venue maps |
| qrcode | QR code generation for tickets |
| Gemini AI (2.0 Flash) | AI chatbot assistant |
| Vanilla CSS | Styling with CSS custom properties |
| Google Fonts | Newsreader + Public Sans typography |
| Material Symbols | Icons |

---

## Troubleshooting

### "Loading... Please wait" stuck on screen
- Supabase free tier servers go to sleep after inactivity
- Wait 10-15 seconds, it should wake up automatically
- If still stuck, check your `.env` keys are correct

### OTP email not received
- Check your spam/junk folder
- Verify EmailJS service and template IDs are correct
- Make sure you have not exceeded EmailJS free tier (200/month)
- Go to EmailJS dashboard → Email History to see if the email was sent

### Payment window does not open
- Check browser console for errors (F12, Console tab)
- Make sure the PaymentModal component is mounted in App.jsx

### Chatbot says "Sorry, I ran into an issue"
- Check `VITE_GEMINI_API_KEY` in `.env`
- Get a key from aistudio.google.com/apikey
- Check browser console (F12) for the exact error message

### Map not showing
- Make sure `leaflet` and `react-leaflet` are installed
- Check your internet connection (maps load from OpenStreetMap servers)

### npm run dev fails
```bash
# Delete node_modules and reinstall
rm -rf node_modules
npm install
npm run dev
```

### Port 5173 already in use
```bash
npm run dev -- --port 3000
```

### EmailJS "Service not found" error
- Double-check `VITE_EMAILJS_SERVICE_ID` matches the Service ID in your EmailJS dashboard
- Make sure the service is connected to an active email provider

### Supabase "JWT expired" or "Invalid API key"
- Regenerate your anon key from Supabase Dashboard → Settings → API
- Update `VITE_SUPABASE_ANON_KEY` in `.env`
- Restart the dev server (`Ctrl+C` then `npm run dev`)

---

## Need Help?

- CampusBot: Click the chat bubble for instant help
- Email: Contact IT Support Helpdesk
- GitHub Issues: Report bugs on the repository

---

## License

This project is built for educational purposes as part of a university internal event management system.

---

Built with ❤️ using React, Supabase, Razorpay, and Gemini AI
