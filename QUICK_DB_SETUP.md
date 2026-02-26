# Quick Database Setup Guide

## Option 1: Use the Initialization Script (Recommended)

1. **Update Firebase Config:**
   - Open `scripts/initFirestore.js`
   - Replace the placeholder values with your actual Firebase config from Firebase Console

2. **Run the script:**
   ```bash
   npm run init-db
   ```

3. **Verify:**
   - Go to Firebase Console > Firestore Database
   - You should see `categories` and `services` collections with sample data

## Option 2: Manual Setup via Firebase Console

### Create Categories Collection:

1. Go to **Firestore Database** > **Data**
2. Click **Start collection**
3. Collection ID: `categories`
4. Click **Add document** and add:

**Document 1:**
- Field: `name` → Type: string → Value: "Facial Treatments"
- Field: `description` → Type: string → Value: "Professional facial care services"
- Field: `icon` → Type: string → Value: (optional - icon URL)
- Field: `slug` → Type: string → Value: "facial-treatments"
- Field: `createdAt` → Type: timestamp → Value: (click to set current time)
- Field: `updatedAt` → Type: timestamp → Value: (click to set current time)

**Document 2:**
- `name`: "Body Treatments"
- `description`: "Relaxing body massage services"
- `slug`: "body-treatments"
- `createdAt`: (timestamp)
- `updatedAt`: (timestamp)

**Continue adding more categories as needed...**

### Create Services Collection:

1. Click **Start collection**
2. Collection ID: `services`
3. Click **Add document** and add:

**Important:** Copy the Document ID of a category first (e.g., "abc123xyz")

**Document 1:**
- Field: `name` → Type: string → Value: "Deep Cleansing Facial"
- Field: `full_price` → Type: number → Value: 50
- Field: `discount_price` → Type: number → Value: 40 (optional)
- Field: `category_id` → Type: string → Value: [paste category document ID]
- Field: `description` → Type: string → Value: "Deep cleansing facial treatment"
- Field: `featured` → Type: boolean → Value: true
- Field: `benefits` → Type: array → Value: ["Clears pores", "Hydrates skin"]
- Field: `procedure` → Type: array → Value: ["Step 1", "Step 2", "Step 3"]
- Field: `duration` → Type: string → Value: "60 minutes"
- Field: `slug` → Type: string → Value: "deep-cleansing-facial"
- Field: `createdAt` → Type: timestamp → Value: (current time)
- Field: `updatedAt` → Type: timestamp → Value: (current time)

**Continue adding more services...**

## Field Types Reference:

- **String**: Text fields (name, description, slug, duration)
- **Number**: Numeric fields (full_price, discount_price)
- **Boolean**: True/false (featured)
- **Array**: List of items (benefits, procedure)
- **Timestamp**: Date/time (createdAt, updatedAt)
- **String** (for category_id): Document ID reference

## Quick Tips:

1. **Document IDs**: Firestore auto-generates IDs - you can use them or set custom ones
2. **Arrays**: When adding arrays in Firebase Console, click "Add field" > Select "array" > Add items
3. **Timestamps**: Click the timestamp field > Select "timestamp" > Click to set current time
4. **category_id**: Must match the exact document ID of a category (not the slug)

## Testing:

After setting up:
1. Start your app: `npm run dev`
2. Visit `/admin/login` and log in
3. Go to `/admin/add-category` or `/admin/add-service` to add more items
4. The app will automatically generate slugs and timestamps

