# How to Run HarvestHub

## Step 1 — Install dependencies
```
npm install
```

## Step 2 — Start the app
```
npx expo start --tunnel
```
(Use --tunnel so it works on any network, even mobile data)

## Step 3 — Open in Expo Go
- Open Expo Go on your phone
- Scan the QR code shown in your terminal

## If you get errors, run this instead:
```
npx expo start --tunnel --clear
```

## Supabase fix (for registration to work):
1. Go to https://supabase.com → your project
2. Authentication → Settings  
3. Turn OFF "Enable email confirmations"
4. Save — done!
