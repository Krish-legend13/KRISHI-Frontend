# FarmChain Frontend-Backend Integration Guide

## 🎉 Integration Complete!

Your FarmChain frontend has been successfully connected to the Go backend with blockchain integration.

## 📁 Files Created/Updated

### New Files Added:
1. **api.js** - Core API integration layer
2. **auth-handler.js** - Authentication page handler
3. **marketplace-handler.js** - Marketplace page handler
4. **traceability-handler.js** - Traceability/verification page handler

### Updated Files:
1. **auth.html** - Added API integration scripts
2. **index.html** - Added API integration scripts
3. **marketplace.html** - Added API integration scripts
4. **traceability.html** - Added API integration scripts

## 🚀 How to Run

### 1. Start Backend Server
```bash
cd E:\BGS Hackathon\farmchain-go
.\farmchain-server.exe
```

The server will start on: http://localhost:5001

### 2. Start Frontend
Open any HTML file in your browser:
- `index.html` - Dashboard
- `auth.html` - Login/Register
- `marketplace.html` - Product listings
- `traceability.html` - Blockchain verification

**Recommended**: Use a local web server to avoid CORS issues:
```bash
# Option 1: Python
cd "E:\BGS Hackathon\bc govt frontend\bc govt"
python -m http.server 3000

# Option 2: Node.js (if installed)
npx http-server -p 3000

# Option 3: VS Code - Use "Live Server" extension
```

Then open: http://localhost:3000

## 🔄 Complete User Flow

### For Farmers:

1. **Register/Login** (auth.html)
   - Click "Register" tab
   - Select "Farmer" role
   - Enter: Name, Phone (10 digits), Location, Password
   - Submit → Auto-login → Redirect to dashboard

2. **Create Product Listing** (marketplace.html)
   - Fill in product details:
     - Crop Name (e.g., "Organic Tomatoes")
     - Quantity (e.g., "100 Quintals")
     - Expected Price (e.g., "2000")
     - Harvest Date
     - Organic Status
   - Submit → Product registered on blockchain!
   - Batch ID generated automatically
   - QR code created

3. **View Products** (marketplace.html)
   - See all your listed products
   - Each product shows blockchain verification badge

### For Consumers:

1. **Register/Login** (auth.html)
   - Click "Register" tab
   - Select "Consumer" role
   - Enter: Name, Phone, Password
   - Submit → Auto-login → Redirect to dashboard

2. **Browse Products** (marketplace.html)
   - View all available products
   - See blockchain-verified badges
   - Click "View Details" to see full info

3. **Verify Product** (traceability.html)
   - Enter Batch ID (e.g., "FAR-TOM-020426-ABC")
   - Click "Enter Scan"
   - See complete product journey:
     - Farmer details
     - Harvest date
     - Organic status
     - Blockchain transaction hash
     - Supply chain timeline

## 🔗 API Integration Details

### Authentication Flow:
1. User logs in → Backend returns JWT token
2. Token stored in localStorage
3. Token sent with every authenticated request
4. Token expires after set time (configurable in backend)

### Backend Endpoints Used:
- `POST /api/auth/register/farmer` - Register farmer
- `POST /api/auth/register/consumer` - Register consumer
- `POST /api/auth/login` - Login
- `GET /api/products` - Get all products
- `POST /api/products` - Create product (farmer only)
- `GET /api/products/verify/:batchId` - Verify product on blockchain

### Token Management:
- Token stored: `localStorage.getItem('farmchain_token')`
- Auto-included in API requests via Authorization header
- Logout: `TokenManager.removeToken()`

## 🎯 Key Features Now Working:

### ✅ Authentication
- Farmer registration with backend
- Consumer registration with backend
- Login with JWT tokens
- Role-based UI (farmers see listing form)
- Logout functionality

### ✅ Marketplace
- Create product listings (farmers)
- Products automatically registered on blockchain
- Batch ID generation
- Display all products from backend
- Real-time blockchain verification badges

### ✅ Traceability
- Enter batch ID to verify
- Fetch product from blockchain
- Display complete product details
- Show blockchain transaction info:
  - Transaction hash
  - Block number
  - Timestamp
  - Verification status

### ✅ Blockchain Integration
- Every product stored on blockchain
- Immutable records
- Verification via blockchain
- Real transaction hashes
- Ganache integration (when running)

## 📱 Testing the Integration

### Test Scenario 1: Farmer Flow
```
1. Go to auth.html
2. Register as Farmer:
   - Name: "Rajesh Kumar"
   - Phone: "9876543210"
   - Village: "Bangalore"
   - Password: "test123"
3. After auto-login, go to marketplace.html
4. Fill product form:
   - Crop: "Organic Tomatoes"
   - Quantity: "100"
   - Price: "50"
   - Date: Select today
   - Organic: Yes
5. Submit → See blockchain confirmation!
6. Copy the Batch ID shown
7. Go to traceability.html
8. Paste Batch ID → Verify!
```

### Test Scenario 2: Consumer Flow
```
1. Go to auth.html
2. Register as Consumer:
   - Name: "Priya Sharma"
   - Phone: "9123456789"
   - Password: "test123"
3. After login, go to marketplace.html
4. Browse products from backend
5. Click "View Details" on any product
6. See complete traceability info!
```

## 🐛 Troubleshooting

### Issue: "Login failed"
- Check backend server is running (http://localhost:5001)
- Verify phone number is 10 digits
- Check browser console for errors

### Issue: "CORS Error"
- Backend has CORS enabled
- Make sure you're using a local server (not file://)
- Backend allows: http://localhost:3000

### Issue: "Products not showing"
- Check backend is running
- Open browser console (F12) to see errors
- Verify API calls in Network tab

### Issue: "Token expired"
- Logout and login again
- Token automatically removed on errors
- Can configure expiry time in backend

## 🎨 UI Features Maintained:
- Multi-language support (5 languages)
- Dark/Light theme toggle
- Responsive design
- Professional styling
- Chatbot interface (ready for integration)

## 🔒 Security Features:
- JWT token authentication
- Password hashing (bcrypt in backend)
- Phone number validation
- Role-based access control
- CORS protection

## 🚀 Next Steps (Optional Enhancements):

1. **QR Code Integration**
   - Add QR scanner library (html5-qrcode)
   - Display QR codes from backend
   - Scan QR to verify products

2. **Real-time Updates**
   - Add WebSocket support
   - Live price updates
   - Instant notifications

3. **Enhanced Dashboard**
   - Display farmer statistics from backend
   - Show consumer purchase history
   - Platform analytics

4. **Payment Integration**
   - Add payment gateway
   - Track transactions on blockchain
   - Automatic payment confirmation

## 📞 Support

If you encounter any issues:
1. Check backend is running on port 5001
2. Check frontend is served via local server
3. Open browser console to see errors
4. Verify Ganache is running (for blockchain mode)

---

## 🎉 Congratulations!

Your FarmChain platform is now fully integrated:
- ✅ Go Backend (Running)
- ✅ Blockchain Integration (Ganache)
- ✅ Smart Contracts (Deployed)
- ✅ Frontend (Connected)
- ✅ Complete User Flows (Working)

**You're ready for your hackathon demo!** 🚀
