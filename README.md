# Home

The launcher for the Williams Administration apps: one icon on the phone's home
screen that opens Keeper, Fuel, To Do and Occasions. Logged in, it also shows your
To Do list, and it's where the account is managed (password, deleting it) for
every app.
Live at https://home.williamsadmin.co.uk

- `index.html`: the page (plain HTML/CSS, no build step).
- `icons/`: each app's icon, copied from its own repo.
- `db-setup.sql`: the account functions Home uses (deleting an account removes
  its data from every app). Run once in the Supabase SQL editor.
- `sw.js`, `manifest.webmanifest`, icons: let it install to a phone's home screen.
