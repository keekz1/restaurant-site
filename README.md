# Baity restaurant website

Next.js site for Baity Lebanese restaurant: menu, allergen guide, catering requests and an admin page. Hosted on AWS Amplify, with data in DynamoDB (eu-north-1) and menu photos in S3.

## Admin page: `/admin`

Logged-in admins can:

- **Menu & allergens:** add, edit, hide or delete items. Set prices, meal-deal prices, photos, vegetarian/spicy/popular flags, and the 14 allergens (contains / may contain) for each item.
- **Categories:** reorder, rename, and edit the notes shown on the menu and the allergen guide.
- **Restaurant details:** name, tagline, phone, email, address and opening hours.
- **Catering requests:** read requests, mark them contacted / booked / declined, delete them.

### One-time setup in AWS

1. **Password.** In Amplify → your app → *Hosting → Environment variables*, add:
   - `ADMIN_PASSWORD`: the admin password (at least 8 characters).
   - `ADMIN_SECRET`: any long random text (signs the login cookie).

2. **Make the variables available to the server.** Amplify only passes environment variables to the build. `amplify.yml` in this repo copies `ADMIN_PASSWORD` and `ADMIN_SECRET` into `.env.production` during the build, so the running site can read them. (A repo `amplify.yml` takes priority over the build settings in the Amplify console.)

3. **Permissions.** The Amplify compute role (the IAM role the site runs as) needs:

   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": ["dynamodb:Scan", "dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:UpdateItem", "dynamodb:DeleteItem"],
         "Resource": [
           "arn:aws:dynamodb:eu-north-1:*:table/menu-items",
           "arn:aws:dynamodb:eu-north-1:*:table/catering-requests"
         ]
       },
       {
         "Effect": "Allow",
         "Action": ["s3:GetObject", "s3:PutObject"],
         "Resource": "arn:aws:s3:::restaurant-menu-photos-2026/menu/*"
       }
     ]
   }
   ```

4. Redeploy, then open `/admin`.

## How the menu data works

- `data/menu.json` is the printed menu, including each item's allergens.
- Everything saved in the admin page goes to the DynamoDB `menu-items` table (partition key `id`) and is applied on top of `menu.json`. Printed items keep a `baseId` linking them to their original.
- Two special records hold settings: `__categories__` (category order and notes) and `__restaurant__` (restaurant details).
- `data/restaurant.json` holds the default restaurant details.

## Development

```bash
npm install
npm run dev
```

To use the admin page locally, create `.env.local` with `ADMIN_PASSWORD=...` and AWS credentials that can reach the tables.
