# EUPHRATES Academy

Your own course website. Visitors browse your courses, watch free preview lessons, pay per course with Paystack (card, bank transfer or USSD), then watch protected videos, track their progress and download a certificate. You manage everything from the Admin area.

It runs on four services. Each has a free way to start:

| Service | What it does |
|---|---|
| **GitHub** | Stores the website's code |
| **Vercel** | Puts the website online, and updates it every time the code on GitHub changes |
| **Supabase** | Database and student logins |
| **Bunny Stream** | Hosts your videos, with links that can't be shared |
| **Paystack** | Takes payments in naira |

Set aside about an hour and a half the first time. Do the steps in order.

---

## Step 1: Put the code on GitHub

1. Create an account at [github.com](https://github.com) if you don't have one.
2. Click **+** (top right) → **New repository**. Name it `euphrates-academy`, choose **Private**, and click **Create repository**.
3. On the next page, click **uploading an existing file**.
4. Unzip `euphrates-academy.zip` on your computer, open the `academy` folder, select **everything inside it** and drag it into the GitHub page. Wait for the upload to finish.
5. Click **Commit changes**.

## Step 2: Set up the database (Supabase)

1. Create an account at [supabase.com](https://supabase.com) and click **New project**. Pick the region closest to your students and save the database password somewhere safe.
2. When the project is ready, open **SQL Editor** → **New query**. Open `supabase/schema.sql` from the zip, copy all of it, paste it in and click **Run**.
3. New query again: paste all of `supabase/seed.sql` and click **Run**. This loads your Asset Accounting course with its 35 lessons.
4. Open **Project Settings** → **API** (or **API Keys**) and copy three things into a notepad:
   - Project URL
   - `anon` / public key
   - `service_role` / secret key (keep this private)

## Step 3: Set up video hosting (Bunny Stream)

1. Create an account at [bunny.net](https://bunny.net) and open **Stream** → **Add Video Library**.
2. In the library, open **Security** and turn on **Embed view token authentication**. Copy the **token authentication key**. Under allowed referrers, add your website address once you have it (Step 5).
3. Note the **Library ID** (shown in the library's API page and in its URLs).

## Step 4: Set up payments (Paystack)

1. Log in to your Paystack business account at [dashboard.paystack.com](https://dashboard.paystack.com).
2. Open **Settings** → **API Keys & Webhooks** and copy the **Test Secret Key** (starts with `sk_test_`). You'll switch to the live key at the end.

## Step 5: Put the website online (Vercel)

1. Go to [vercel.com](https://vercel.com) and sign up **with your GitHub account**.
2. Click **Add New** → **Project**, find `euphrates-academy` and click **Import**.
3. Open **Environment Variables** and add each of these (name on the left, your value on the right):

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | For now `https://euphrates-academy.vercel.app` (you'll see the real address after deploying; update it then) |
| `NEXT_PUBLIC_SITE_NAME` | `EUPHRATES Academy` |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service_role key |
| `PAYSTACK_SECRET_KEY` | Paystack test secret key |
| `BUNNY_LIBRARY_ID` | Bunny library ID |
| `BUNNY_TOKEN_KEY` | Bunny token authentication key |

4. Click **Deploy**. After a minute or two you get your web address.
5. If the address is different from what you entered for `NEXT_PUBLIC_SITE_URL`, change that variable (**Settings** → **Environment Variables**) and click **Redeploy** under **Deployments**.

## Step 6: Connect the pieces

1. **Supabase** → **Authentication** → **URL Configuration**: set **Site URL** to your web address and add `https://YOUR-ADDRESS/auth/callback` under **Redirect URLs**.
2. **Paystack** → **Settings** → **API Keys & Webhooks**: set the **Test Webhook URL** to `https://YOUR-ADDRESS/api/paystack/webhook`.
3. **Bunny** → your library → **Security**: add your web address to the allowed referrers.

## Step 7: Make yourself admin

1. Open your website, click **Sign up** and create your account.
2. In Supabase → **SQL Editor**, run this (with your email):
   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```
3. Refresh the website. **Admin** now appears in the top menu.

## Step 8: Test a purchase

1. Log out, sign up with a second email, open the course and click **Buy course**.
2. On the Paystack page, pay with one of Paystack's test cards (listed in Paystack's docs under *Test Payments*).
3. You should come back to "Payment confirmed" and the course should open. In Admin → **Sales** you'll see the payment.

## Step 9: Go live

1. When your Paystack business is verified, copy the **Live Secret Key** (`sk_live_…`), replace `PAYSTACK_SECRET_KEY` in Vercel with it, and redeploy.
2. In Paystack, set the **Live Webhook URL** to the same webhook address as Step 6.
3. Optional: buy a domain (for example `euphratesacademy.com`) and add it in Vercel → **Settings** → **Domains**. Then update `NEXT_PUBLIC_SITE_URL`, the Supabase URLs, Paystack webhook and Bunny referrers to the new address.
4. Supabase's built-in email sender is limited. Before launch, connect your own (for example Zoho Mail or Resend) under Supabase → **Authentication** → **SMTP Settings**, so signup and password emails arrive reliably.

---

## Everyday use

**Add a video to a lesson**
1. In Bunny, open your library → **Upload** and upload the video.
2. Click the video and copy its **Video ID**.
3. On your site: Admin → Courses → your course → **Curriculum** → click the lesson → paste the ID into **Bunny video ID**, add the duration in minutes, and click **Save lesson**.

**Set the price**: Admin → course → **Settings** → **Price (₦)** → **Save changes**. The Asset Accounting course starts at ₦25,000 as a placeholder. Change it to your price.

**Free preview lessons**: tick **Free preview** on a lesson so visitors can watch it before buying. Lesson 1 is a free preview to start with.

**Someone paid you by bank transfer**: ask them to sign up, then Admin → **Learners** → **Give course access**.

**Hide a course while you prepare it**: Admin → Courses → ⋯ → **Unpublish**.

**Change the website later**: edit the files on GitHub (or upload new ones). Vercel updates the live site automatically within a minute or two.

## Costs to expect

All five services have free starting plans. Paystack takes a fee per payment. Bunny charges a small amount for storage and streaming as students watch. Vercel's free plan is for non-commercial use, so move to its paid plan once you're selling. Supabase's free plan pauses projects that go unused for a week; upgrade before launch so your site never sleeps.

## Project layout
```
supabase/schema.sql          database tables and access rules
supabase/seed.sql            your Asset Accounting course
src/app/(site)/              public pages: home, courses, course page, my learning, certificate, login
src/app/learn/               lesson player
src/app/admin/               admin: courses, curriculum, settings, learners, sales
src/lib/paystack.ts          start, verify and confirm payments
src/lib/checkout.ts          the Buy button
src/lib/bunny.ts             signed video links
src/lib/adminActions.ts      everything the admin buttons do
```
