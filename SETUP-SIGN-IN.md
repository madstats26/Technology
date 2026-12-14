# Connecting sign-in, saved progress, tasks and battles

The site works now in **demo mode**: sign-in, the teacher dashboard, tasks and battles all run, but only inside one browser. These steps connect it to a free database so progress follows students to any device and into next year, and you can see it from your dashboard.

You need: about 30 minutes, and (for Microsoft sign-in) help from whoever manages the school's Microsoft 365. Class codes and email links work without Microsoft sign-in, so you can start with those and add Microsoft later.

## Before you start: data protection

Students are under 18, so check with the principal and the school's data protection lead first. Points to share with them:

- **What's stored:** each student's name, their sign-in code, their school email (only if they use Microsoft sign-in), and the progress the site already saves on their device (game scores, badges, ticks, CBA notes). Nothing else.
- **Where:** a Supabase project in the **EU (Ireland, eu-west-1)** region. Supabase offers a Data Processing Agreement.
- **Who can see it:** each student sees only their own data. Teachers see only their own classes. This is enforced by the database itself (row level security), not just the website.
- **Deleting it:** remove a student in the dashboard and their progress is deleted with them. Delete leavers' data each summer.
- A draft notice for students and parents is in `PRIVACY-NOTICE-DRAFT.md`.

## 1. Create the database

1. Go to supabase.com and sign up with a school email address.
2. Create a new project. Name it `technology`, choose the region **West EU (Ireland)**, and save the database password somewhere safe.

## 2. Create the tables and rules

1. In the project, open **SQL Editor** and choose **New query**.
2. Open `supabase/schema.sql` from this repository, copy all of it, paste it in, and press **Run**. You should see "Success".
3. Do the same with `supabase/exams.sql` (the tables for online and paper exams). If your database was set up before exams were added, just run this one file; it changes nothing else.
4. Do the same with `supabase/planning.sql` (year plans, units on tasks and exams, and the private Documents folder for teachers).

## 3. Turn on class-code sign-in

In **Authentication**, find the sign-in providers settings and switch on **anonymous sign-ins**. (Class codes use these: the code links the device to the student.)

## 4. Tell Supabase the site's address

In **Authentication → URL Configuration**:

- **Site URL:** `https://madstats26.github.io/Technology/`
- **Redirect URLs:** add `https://madstats26.github.io/Technology/**`

## 5. Connect the website

1. In **Project Settings → API**, copy the **Project URL** and the **anon public** key. The anon key is safe to publish: the database rules protect the data.
2. In this repository, open `assets/config.js` and paste them in:

```js
supabaseUrl: "https://xxxxxxxx.supabase.co",
supabaseKey: "eyJhbGciOi...",
```

3. Commit and push. The demo banners disappear and sign-in goes live.

## 6. Make yourself the teacher

1. On the site, open **account.html**. Under **Teachers**, type your school email and press **Email me a link**. Open the link in the email: you're signed in. (Or use Microsoft, once step 7 is done.)
2. In the Supabase SQL Editor, run this with your own email address:

```sql
insert into public.teachers(uid, name) select id, 'Mr Madden' from auth.users where email = 'your.email@school.ie' on conflict do nothing;
delete from public.students where email = 'your.email@school.ie';
```

   The second line removes the student entry your first sign-in made.
3. Open **teacher.html**: your dashboard opens. Add a class, paste in the class list, and print the code cards. Add another teacher the same way.

## 7. Microsoft sign-in (needs the school's Microsoft 365 admin)

Ask IT to register an app in **Microsoft Entra ID → App registrations**:

- **Name:** Technology revision site
- **Supported account types:** accounts in this organisational directory only (single tenant)
- **Redirect URI (Web):** `https://<your-project>.supabase.co/auth/v1/callback`
- Create a **client secret** and give you the **Application (client) ID**, the **secret value** and the **Directory (tenant) ID**.

Then in Supabase **Authentication → Providers → Azure**, switch it on and enter the client ID, the secret, and the tenant URL `https://login.microsoftonline.com/<tenant-id>`.

Finally set `microsoft: true` in `assets/config.js`, and push. Optionally, to allow only school accounts, run in the SQL Editor:

```sql
insert into public.allowed_domains(domain) values ('yourschool.ie');
```

Students who sign in with Microsoft for the first time appear under **Not in a class yet** in your dashboard: add them to their class there.

## How it works day to day

- Students sign in once on each device. Their progress saves to their account a few seconds after any change, and loads on any other device.
- On a shared laptop, signing out clears the device for the next person. When someone signs in on a device that already has progress on it, the site asks whether it's theirs.
- Progress stays with the student, so moving them into next year's class keeps everything.
- **Battles:** open **battle.html#host** (or Battles in the dashboard), pick the questions, and students join at **battle.html** with the PIN.
- **Tasks:** set them in the dashboard. They appear in each student's account page and in "What's due" on the Junior Cycle home, and students tick them off.

## If something goes wrong

- **The demo banner still shows:** check `assets/config.js` has both values and is pushed.
- **"That code was not found":** check the code in the dashboard (codes aren't case sensitive).
- **The teacher dashboard says it's for teachers:** step 6 hasn't been done for that account.
- **Battles don't connect:** in Supabase, check Realtime is enabled for the project (it is by default).
