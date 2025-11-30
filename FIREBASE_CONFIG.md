# RoyTopUp Firebase Configuration

## Project Details
- **Project Name**: RoyTopUp
- **Service**: Free Fire Diamond Top-Up Platform (Bangladesh)
- **Firebase Project ID**: `bilai-top-up`
- **Region**: Bangladesh
- **Database**: Firestore (Real-time)

## Firebase Configuration

### API Key & Credentials
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyCSC-6WM5sUi5mMrw4DlO4-9_aFa7fX0Z8",
  authDomain: "bilai-top-up.firebaseapp.com",
  projectId: "bilai-top-up",
  storageBucket: "bilai-top-up.firebasestorage.app",
  messagingSenderId: "576723443646",
  appId: "1:576723443646:web:cb0aea65da0a79a21163ef",
  measurementId: "G-D226N8W6NV"
};
```

## Firestore Collections Schema

### 1. `users` Collection
Stores user profile and account information.

**Document ID**: User's Firebase UID

**Fields**:
```javascript
{
  uid: string,                    // Firebase UID (unique)
  email: string,                  // User email
  displayName: string,            // User display name
  photoURL: string,               // Profile picture URL
  balance: number,                // Wallet balance in TK
  createdAt: timestamp,           // Account creation date
  lastLogin: timestamp            // Last login time
}
```

### 2. `orders` Collection
Stores all diamond purchase orders.

**Document ID**: Auto-generated

**Fields**:
```javascript
{
  uid: string,                    // User's Firebase UID
  email: string,                  // User email
  ffUid: string,                  // Free Fire UID
  mobileNumber: string,           // Contact number
  packageName: string,            // Diamond package name
  price: number,                  // Order price in TK
  transactionId: string,          // bKash transaction ID
  status: string,                 // Pending | Completed | Rejected
  createdAt: timestamp,           // Order creation time
  updatedAt: timestamp            // Last update time
}
```

### 3. `deposits` Collection
Stores wallet deposit history.

**Document ID**: Auto-generated

**Fields**:
```javascript
{
  uid: string,                    // User's Firebase UID
  amount: number,                 // Deposit amount in TK
  transactionId: string,          // bKash transaction ID
  status: string,                 // Pending | Completed | Rejected
  createdAt: timestamp,           // Deposit creation time
  updatedAt: timestamp            // Last update time
}
```

## Authentication

### Method: Google Firebase Authentication
- **Provider**: Google OAuth 2.0
- **Sign-in Flow**: Google Popup
- **Available Pages**: All protected pages

**Admin Emails** (with special access):
- `samirkumarspondon786@gmail.com`
- `roypapon103@gmail.com`

## Firestore Security Rules

### Current Setup
- ✅ Users can read/write their own documents
- ✅ Public read access for admin operations
- ✅ Transaction support for balance updates

## Implementation Files

### Core Files
- `script.js` - Main dashboard & order management
- `main.js` - User account operations
- `admin.js` - Admin dashboard
- `login.html` - Authentication page
- `account.html` - User profile

### Collections Used In Each File
| File | Collections Used |
|------|------------------|
| script.js | orders, users |
| main.js | users, orders, deposits |
| admin.js | users, orders, deposits |
| login.html | users |
| account.html | users, orders, deposits |

## Common Operations

### 1. Create Order
```javascript
await db.collection("orders").add({
  uid: user.uid,
  email: user.email,
  ffUid: ffUid,
  mobileNumber: mobileNumber,
  packageName: packageName,
  price: price,
  transactionId: transactionId,
  status: "Pending",
  createdAt: firebase.firestore.FieldValue.serverTimestamp(),
  updatedAt: firebase.firestore.FieldValue.serverTimestamp()
});
```

### 2. Update Order Status
```javascript
await db.collection("orders").doc(orderId).update({
  status: "Completed",
  updatedAt: firebase.firestore.FieldValue.serverTimestamp()
});
```

### 3. Load User Orders
```javascript
const snapshot = await db.collection("orders")
  .where("uid", "==", uid)
  .orderBy("createdAt", "desc")
  .get();
```

### 4. Update User Balance
```javascript
await db.runTransaction(async (t) => {
  const doc = await t.get(ref);
  const newBal = (doc.data()?.balance || 0) + amount;
  t.set(ref, { balance: newBal }, { merge: true });
});
```

## Error Handling

All Firebase operations include:
- ✅ Try-catch blocks
- ✅ Console error logging
- ✅ User-friendly error messages
- ✅ Input validation

## Initialization Checks

All files use safe Firebase initialization:
```javascript
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}
```

This prevents duplicate app initialization errors.

## Performance Optimizations

- ✅ Indexed queries for faster sorting
- ✅ `orderBy` with pagination ready
- ✅ Firestore compound indexes for complex queries
- ✅ Efficient document structure

## Status Values

### Order Status
- `Pending` - Awaiting admin approval
- `Completed` - Successfully processed
- `Rejected` - Rejected by admin

### Deposit Status
- `Pending` - Awaiting approval
- `Completed` - Balance credited
- `Rejected` - Rejected by admin

## Maintenance

### Regular Tasks
1. Monitor Firestore quotas
2. Review failed transactions
3. Backup important data
4. Update security rules if needed
5. Monitor authentication logs

### Monitoring
- View Firestore usage: Firebase Console → Firestore
- Check auth logs: Firebase Console → Authentication
- Monitor real-time activity: Firestore tab

## Support & Contact

For Firebase-related issues:
- Email: samirkumarspondon786@gmail.com
- WhatsApp: 01731104441
- Backup Admin: roypapon103@gmail.com
