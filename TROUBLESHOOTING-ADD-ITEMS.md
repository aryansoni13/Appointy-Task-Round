# Troubleshooting: Items Not Appearing After Adding

## Issue
When you add content (link or image), it doesn't appear on the website.

## Possible Causes & Solutions

### 1. Check if Item is Being Saved to MongoDB

**Test the database connection:**
```
Visit: http://localhost:9002/api/test-db
```
Should show: `"success": true`

**Check if items exist in database:**
```
Visit: http://localhost:9002/api/items/all
```
Should show a JSON array of items.

### 2. Check Browser Console for Errors

1. Open browser DevTools (F12)
2. Go to Console tab
3. Try adding an item
4. Look for red error messages

Common errors:
- **GOOGLE_API_KEY not set**: AI processing will fail
- **Network error**: Check if dev server is running
- **500 Internal Server Error**: Check server terminal logs

### 3. Check Server Terminal Logs

When you add an item, you should see:
```
Saving item with data: { url: '...', text: '...', ... }
Item saved successfully: 507f1f77bcf86cd799439011
```

If you see errors, they'll appear here.

### 4. Test with Simple Route (No AI Processing)

I've created a simpler route that doesn't require AI processing:

**Update your `saveItem` function temporarily:**

In `src/lib/api/items.ts`, change line 24:
```typescript
// FROM:
const response = await fetch("/api/items", {

// TO:
const response = await fetch("/api/items/simple", {
```

This bypasses AI processing and saves directly to MongoDB.

### 5. Verify Environment Variables

Check your `.env` file has:
```
MONGODB_URI=mongodb+srv://...
GOOGLE_API_KEY=AIzaSy...  # Required for AI processing
```

### 6. Check MongoDB Connection String

Make sure your MongoDB URI:
- ✅ Has correct username/password
- ✅ Has correct cluster address
- ✅ Includes database name
- ✅ Has IP whitelist configured (or use 0.0.0.0/0 for testing)

### 7. Manual Test: Add Item via API

Open browser console and run:
```javascript
// Test adding a link
fetch('/api/items/simple', {
  method: 'POST',
  body: (() => {
    const fd = new FormData();
    fd.append('type', 'link');
    fd.append('url', 'https://example.com');
    fd.append('title', 'Test Link');
    fd.append('description', 'Testing');
    fd.append('tags', 'test, debug');
    return fd;
  })()
}).then(r => r.json()).then(console.log);
```

Expected response:
```json
{
  "success": true,
  "item": { "_id": "...", "title": "Test Link", ... }
}
```

### 8. Check if Dashboard is Fetching Items

In browser console:
```javascript
fetch('/api/items')
  .then(r => r.json())
  .then(console.log);
```

Should return array of items from MongoDB.

### 9. Force Refresh Dashboard

After adding an item, manually refresh:
```javascript
// In browser console
window.location.reload();
```

If item appears after manual refresh, the auto-refresh callback isn't working.

### 10. Check Item Model Schema

The item must have all required fields:
- ✅ `title` (string)
- ✅ `contentType` (string)
- ✅ `sourceType` (string)
- ✅ `embedding` (array of numbers)

## Quick Fix Steps

### Step 1: Use Simple Route
Change `src/lib/api/items.ts` line 24 to use `/api/items/simple`

### Step 2: Test Adding Item
1. Click + button
2. Add a link: `https://example.com`
3. Title: "Test"
4. Click Save

### Step 3: Check if It Appears
- Should see success toast
- Item should appear in grid
- If not, check browser console

### Step 4: Check Database
Visit: `http://localhost:9002/api/items/all`
- Should see your test item in the JSON

## Still Not Working?

### Debug Checklist:
- [ ] MongoDB connection working (`/api/test-db`)
- [ ] Items exist in database (`/api/items/all`)
- [ ] No errors in browser console
- [ ] No errors in server terminal
- [ ] Using simple route (no AI processing)
- [ ] Dashboard refreshes after adding

### Get More Info:

1. **Check what's being sent:**
```javascript
// In AddContentButton, add this before saveItem():
console.log('Sending data:', data);
```

2. **Check server response:**
```javascript
// In AddContentButton, add this after saveItem():
console.log('Server response:', savedItem);
```

3. **Check if refresh is called:**
```javascript
// In page.tsx handleItemAdded, add:
console.log('Refreshing dashboard...');
```

## Common Solutions

### Solution 1: Missing GOOGLE_API_KEY
If you don't have a Google API key:
1. Use the simple route (`/api/items/simple`)
2. Or get a key from: https://makersuite.google.com/app/apikey

### Solution 2: MongoDB Not Connected
1. Check `.env` file
2. Test connection: `/api/test-db`
3. Verify IP whitelist in MongoDB Atlas

### Solution 3: Auto-Refresh Not Working
1. Use manual refresh: `window.location.reload()`
2. Or check if callback is wired correctly

## Need More Help?

Share these details:
1. Browser console errors (screenshot)
2. Server terminal logs (copy/paste)
3. Response from `/api/test-db`
4. Response from `/api/items/all`
5. What happens when you add an item
