# AS Wambai Construction Connect — starter project

This is the first mobile-friendly Progressive Web App (PWA) starter for the Abuja pilot.

## Important limitations
- This is a **front-end demonstration**, not a production marketplace.
- Demo registrations and job requests are stored only in the current browser's local storage.
- No account is created, no information is transmitted, no real photo or certificate upload occurs, and no real notification is sent.
- The Owner Review screen is deliberately labelled DEMO. It has no authentication and is NOT secure. Never use it to approve real workers.
- Do not enter real customers' personal information until a secure backend and access controls are implemented.

## Preview
Open `index.html` in a local web preview or deploy the folder to an HTTPS static host. For PWA installation, serve it over HTTPS (or localhost).

## Phone-first next steps
1. Download and unzip this project.
2. Create a GitHub account if you do not already have one.
3. In Chrome on Android, open GitHub and create a private repository named `as-wambai-construction-connect`.
4. Upload the files and folders from this project, preserving the folder structure.
5. Connect the repository to a static hosting provider that supports HTTPS, such as Cloudflare Pages or Netlify.
6. Test the public preview link on your phone. Do not advertise it as a live service yet.

## Production development still required
1. Create a Supabase project.
2. Apply `supabase/schema.sql` only after reviewing it.
3. Add Supabase Auth and server-side role management.
4. Configure private storage buckets and upload policies for portfolio images and certificates.
5. Implement database-backed registration, worker review, client requests, quotations, and audit logs.
6. Add secure owner authentication (MFA recommended) and server-side authorization.
7. Add privacy notice, terms, dispute handling, backups and operational support.
8. Integrate payments only after the job and commission process has been tested.

## Proposed pilot rules
- Launch geography: Abuja first, then Nigeria.
- Worker applications require owner approval.
- Portfolio photos are required where practical; relevant certificates/licences are requested where applicable.
- A worker must not be publicly listed or receive marketplace leads before approval.
- Rejected applicants should receive a reason and a route to correct and reapply.
- Keep a review log for every approval, rejection, suspension or reinstatement.
