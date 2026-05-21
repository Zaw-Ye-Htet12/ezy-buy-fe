# EzyBuy — AI Agent Build Instructions v2.0
> Read this entire file before writing any code. This is your single source of truth.

---

## 0. What You Are Building

A **fast ordering system** for a Myanmar retail store — think McDonald's self-order kiosk on a customer's phone. Not a marketing website. Products are the landing page. Ordering takes under 2 minutes.

**Two sides:**
- **Customer app** — fast kiosk-style ordering on their own phone
- **Owner dashboard** — manage products, orders, analytics, settings

**Backend:** Already built in NestJS. Your job is the Next.js 15 frontend only.

---

## 1. Stack — Non-Negotiable

```
Next.js 15        App Router (never pages router)
TypeScript        strict mode, zero `any` types
Tailwind CSS      utility classes only, no inline styles
shadcn/ui         component library
Axios             HTTP client
React Hook Form   + Zod for all forms
Lucide React      icons
Recharts          analytics charts
```

**Already built — do not recreate:**
```
src/lib/api.ts                Axios + JWT interceptors + auto-refresh
src/context/AuthContext.tsx   user state, login/logout/register
src/context/CartContext.tsx   cart state → localStorage
src/types/index.ts            all TypeScript interfaces
src/lib/services/             auth, product, order services
src/lib/utils/format.ts       formatMMK, formatDate, getOrderStatusConfig
src/app/layout.tsx            root layout + providers + Toaster
src/components/layout/        Navbar, Footer, MainLayout
src/components/auth/          ProtectedRoute
```

---

## 2. Brand Colors

```
Primary:   #e11d48   all CTAs, active states, accents
Light:     #fde6f3   backgrounds, hover fills, selected cards
Dark:      #9f0f35   hover on primary buttons
White:     #ffffff   cards, surfaces, inputs
Text:      #111827   headings (gray-900)
Subtle:    #6b7280   body (gray-500)
```

**Status colors:**
```
pending                      amber-500  / bg-amber-50
pending_payment_verification blue-500   / bg-blue-50
confirmed                    green-600  / bg-green-50
preparing                    orange-500 / bg-orange-50
ready                        teal-600   / bg-teal-50
out_for_delivery             purple-600 / bg-purple-50
delivered                    green-700  / bg-green-50
cancelled                    red-600    / bg-red-50
```

---

## 3. Authentication Rules

```
Guest (no account)
  ✅ Browse all products
  ✅ Add to cart
  ✅ Click & Collect checkout
  ✅ Upload payment slip
  ❌ Home Delivery (requires account)
  ❌ Order history (requires account)

Customer (logged in)
  ✅ Everything above
  ✅ Home Delivery
  ✅ Saved addresses
  ✅ Order history
  ✅ Reorder from history

Admin
  ✅ Full dashboard
  ❌ Customer ordering flow
```

**Login gate rule:** Only trigger login when customer selects Home Delivery at checkout. Never block browsing or Click & Collect with a login wall.

---

## 4. API Reference

**Base URL:** `process.env.NEXT_PUBLIC_API_URL`
**Auth header:** `Authorization: Bearer {accessToken}`
**Tokens:** `localStorage` keys `accessToken` and `refreshToken`

### Auth
```
POST /auth/register           { fullName, email, phone?, password }
POST /auth/login              { email, password }
POST /auth/refresh            { refreshToken }
POST /auth/logout             { refreshToken }
GET  /auth/me
PATCH /auth/change-password   { currentPassword, newPassword }
POST /auth/forgot-password    { email }
POST /auth/reset-password     { token, newPassword }
```

### Products (public — no auth)
```
GET /products        ?categoryId=&search=   → Product[]
GET /products/:id                           → Product
GET /categories                             → Category[]
```

### Addresses (auth required)
```
GET    /addresses
POST   /addresses      { label?, addressLine1, city, latitude, longitude }
PATCH  /addresses/:id
DELETE /addresses/:id
```

### Orders
```
POST  /orders                  { fulfillmentType, items[], addressId?, slotTime?,
                                  guestName?, guestPhone?, specialInstructions? }
GET   /orders/my               requires auth — ?status=&page=&limit=
GET   /orders/my/:id           requires auth
GET   /orders/track/:orderNumber  public — guest order tracking
PATCH /orders/:id/cancel       { reason? }
POST  /orders/:id/payment-slip multipart: { slip, paymentMethod, transactionRef? }
GET   /orders/:id/payment
GET   /orders/:id/qr-code
GET   /payment-accounts        → StorePaymentAccount[]
POST  /delivery/validate       { addressId } → { withinRadius, distanceKm, deliveryFee }
```

### Admin
```
GET    /admin/orders           ?status=&fulfillmentType=&search=&page=&limit=
GET    /admin/orders/:id
PATCH  /admin/orders/:id/status          { status }
PATCH  /admin/orders/:id/assign-delivery { deliveryPersonId }
PATCH  /admin/orders/:id/cancel          { reason? }
GET    /admin/payments/pending
PATCH  /admin/payments/:id/approve
PATCH  /admin/payments/:id/reject        { reason, note? }
GET    /admin/products
POST   /admin/products         multipart
PATCH  /admin/products/:id
DELETE /admin/products/:id
POST   /admin/products/:id/images
DELETE /admin/products/:id/images        { imageUrls[] }
GET    /admin/categories
POST   /admin/categories
PATCH  /admin/categories/:id
DELETE /admin/categories/:id
GET    /admin/customers
PATCH  /admin/customers/:id              { isActive }
GET    /admin/payment-accounts
POST   /admin/payment-accounts
PATCH  /admin/payment-accounts/:id
GET    /admin/store-settings
PATCH  /admin/store-settings
GET    /admin/analytics/summary          → { todayRevenue, todayOrders,
                                            pendingPayments, preparingOrders }
GET    /admin/analytics/orders-by-day    → [{ date, count, revenue }] (7 days)
GET    /admin/analytics/top-products     → [{ product, orderCount }] (top 5)
GET    /admin/analytics/by-fulfillment   → [{ type, count }]
GET    /admin/analytics/peak-hours       → [{ hour, count }]
```

---

## 5. Checkout Flow — Critical

This is the core of the app. Single page, linear, fast.

```
Cart drawer opens (slide from right)
  ↓
Customer taps "Checkout"
  ↓
/checkout — single page with sections:

  Section 1: Fulfillment
    [Click & Collect card]   [Home Delivery card]
    ↓ if Home Delivery selected and NOT logged in:
    Show inline prompt: "Create an account or log in to use delivery"
    [Login]  [Register]  buttons — do not redirect, open modal

  Section 2: Details
    Click & Collect → time slot picker
    Home Delivery   → address selector (logged in users)

  Section 3: Contact
    Guest:    name + phone fields (required)
    LoggedIn: pre-filled, editable

  Section 4: Payment
    Payment method cards (from GET /payment-accounts)
    Selected method shows: account name, number, amount, QR if available
    Instruction: "Transfer exactly X MMK then upload screenshot"
    File upload zone (slip image)
    Optional transaction ref input

  Section 5: Order note
    Optional special instructions textarea

  [Place Order button — full width, h-12]
    Step 1: POST /orders
    Step 2: POST /orders/:id/payment-slip
    Step 3: Show confirmation modal (not new page)
```

**Confirmation modal contains:**
- Order number (large, bold)
- Status badge
- For Click & Collect: QR code from GET /orders/:id/qr-code
- "Track Order" link → /orders/track/:orderNumber
- "Order Again" button clears cart

---

## 6. Guest Order Tracking

Route: `/orders/track/:orderNumber` — public, no auth required

```
Input: order number (or arrives via link from confirmation)
Fetch: GET /orders/track/:orderNumber
Show:
  - Order number + date
  - Status tracker (visual stepper)
  - Items list
  - Payment status
  - For Click & Collect: QR code when status = ready
  - For delivery: estimated delivery info
```

---

## 7. Page Map

### Customer
```
/                    Products page (kiosk landing — NO hero, NO marketing)
/products/[id]       Product detail + options + add to cart
/checkout            Single checkout page
/orders/track/[num]  Guest order tracking (public)
/login               Login modal or page
/register            Register page with onboarding steps
/account             Order history (auth required)
/account/addresses   Saved addresses (auth required)
/forgot-password     Password reset request
/reset-password      Password reset with token
```

### Admin
```
/admin               Dashboard + analytics
/admin/orders        Live order queue
/admin/orders/[id]   Order detail + actions
/admin/payments      Slip verification queue
/admin/products      Product list
/admin/products/new  Create product
/admin/products/[id] Edit product
/admin/categories    Category management
/admin/customers     Customer list
/admin/settings      Store config + payment accounts
```

---

## 8. Folder Structure

```
src/
├── app/
│   ├── (customer)/layout.tsx     MainLayout wrapper
│   ├── (customer)/page.tsx       Products landing
│   ├── (customer)/products/[id]/ Product detail
│   ├── (customer)/checkout/      Checkout page
│   ├── (customer)/orders/track/[orderNumber]/
│   ├── (customer)/account/       Protected: history + addresses
│   ├── (auth)/login/
│   ├── (auth)/register/
│   ├── (auth)/forgot-password/
│   ├── (auth)/reset-password/
│   ├── (admin)/layout.tsx        Admin layout + sidebar
│   ├── (admin)/admin/            All admin pages
│   ├── layout.tsx                Root layout
│   └── globals.css
├── components/
│   ├── ui/                       shadcn — do not modify
│   ├── layout/                   Navbar, Footer, AdminSidebar
│   ├── products/                 ProductCard, ProductGrid, CategoryFilter,
│   │                             ProductOptionSelector, ProductCardSkeleton
│   ├── cart/                     CartDrawer, CartItem, CartSummary
│   ├── checkout/                 FulfillmentSelector, TimeSlotPicker,
│   │                             AddressSelector, PaymentMethodSelector,
│   │                             SlipUploadArea, OrderConfirmModal
│   ├── orders/                   OrderCard, OrderStatusBadge,
│   │                             OrderStatusTracker, QRCodeDisplay
│   ├── admin/                    StatsCard, OrderTable, SlipVerificationCard,
│   │                             ProductForm, ImageUploadGrid, AnalyticsCharts
│   └── shared/                   EmptyState, LoadingSpinner, ConfirmDialog
├── context/
│   ├── AuthContext.tsx           ALREADY BUILT
│   └── CartContext.tsx           ALREADY BUILT
├── lib/
│   ├── api.ts                    ALREADY BUILT
│   ├── services/                 ALREADY BUILT
│   └── utils/format.ts           ALREADY BUILT
└── types/index.ts                ALREADY BUILT
```

---

## 9. Key Components Behavior

### CartDrawer
```
Triggered by cart icon in navbar
Slides in from right (Sheet component)
Shows items list + subtotal
"Checkout" button at bottom → /checkout
"Continue Shopping" closes drawer
Shows item count badge on nav icon
```

### FulfillmentSelector
```
Two large tappable button cards side by side
Selected:   border-2 border-[#e11d48] bg-[#fde6f3]
Unselected: border border-gray-200 bg-white
NEVER use radio inputs — always styled button cards
Home Delivery card: show lock icon if guest
  → tap shows inline auth prompt (not redirect)
```

### SlipUploadArea
```
Dashed border zone
Tap → open file picker (image/*, max 5MB)
After select → show preview + filename
Validate size client-side before upload
Error shown inline below zone
```

### OrderStatusTracker
```
Horizontal stepper row
Completed: filled #e11d48 circle + checkmark
Current:   #e11d48 ring + pulse animation
Future:    gray empty circle
Lines between: #e11d48 if completed, gray if not
```

### AnalyticsCharts (admin only)
```
Use Recharts library
Revenue by day    → BarChart (7 days, color #e11d48)
Orders by day     → BarChart (7 days, color #fde6f3 stroke #e11d48)
By fulfillment    → PieChart (2 segments)
Peak hours        → BarChart (24 hours)
Top products      → horizontal BarChart (top 5)
All charts: responsive, no legend clutter, tooltips show MMK
```

### AdminSidebar
```
Fixed w-64 on lg:, Sheet drawer on mobile
Nav items with icons + labels
Active: bg-[#fde6f3] text-[#e11d48] font-medium rounded-lg
Badges on Orders and Payments items (pending counts)
Store name + logo at top
Admin user name + logout at bottom
```

---

## 10. Customer Onboarding (Register Flow)

New customers registering should feel guided, not overwhelmed.

```
Step 1: Account basics
  Full name, email, password
  Progress bar: step 1 of 3

Step 2: Contact
  Phone number (required for delivery)
  Progress bar: step 2 of 3

Step 3: Done
  Welcome message
  "Start Ordering" CTA → /
  Skip address (can add later at checkout)
```

---

## 11. UX Rules — Non-Negotiable

```
Products are the landing page  No hero, no marketing, products immediately visible
Cart is a drawer               Never a separate page
Checkout is one page           All steps on one scrollable page
Confirmation is a modal        Never redirect to a new page
No login wall for browsing     Authentication only when delivery selected
Mobile first                   Design for 375px, all CTAs w-full h-12
Loading states required        Every async button shows Loader2 spinner
Error handling required        All errors → toast notification
Empty states required          Every list needs empty state + CTA
MMK format required            Always formatMMK() — never raw numbers
Debounce search                300ms delay before API call
```

---

## 12. Admin Order Queue Behavior

```
Auto-refresh every 30 seconds
Sound alert on new order (Audio API — short beep)
Color-coded rows by status
Status update inline (dropdown showing valid next statuses only)
Valid transitions:
  pending                     → pending_payment_verification, cancelled
  pending_payment_verification→ confirmed, pending, cancelled
  confirmed                   → preparing, cancelled
  preparing                   → ready
  ready                       → out_for_delivery (delivery), delivered (collect)
  out_for_delivery            → delivered
  delivered                   → (none)
  cancelled                   → (none)
```

---

## 13. Analytics Dashboard

```
4 stat cards row:
  Today's Revenue    (formatMMK)
  Orders Today       (count)
  Pending Payments   (count — links to /admin/payments)
  Being Prepared     (count)

Charts row:
  Revenue last 7 days  (BarChart full width)

Charts row 2:
  Orders by fulfillment type (PieChart)
  Peak ordering hours        (BarChart)

Top 5 products table:
  Rank, product name, order count, revenue
```

---

## 14. Forms — All Use This Pattern

```typescript
const schema = z.object({
  field: z.string().min(1, 'Required'),
})

const form = useForm({ resolver: zodResolver(schema) })

const onSubmit = async (data) => {
  try {
    setLoading(true)
    await apiCall(data)
    toast({ title: 'Success', description: '...' })
  } catch (err) {
    toast({
      title: 'Error',
      description: axios.isAxiosError(err)
        ? err.response?.data?.message || 'Something went wrong'
        : 'Something went wrong',
      variant: 'destructive',
    })
  } finally {
    setLoading(false)
  }
}
```

---

## 15. Do Not List

```
❌ No any TypeScript types
❌ No <img> for products — use Next.js <Image />
❌ No hardcoded API URLs — use process.env.NEXT_PUBLIC_API_URL
❌ No inline styles — Tailwind classes only
❌ No radio inputs for fulfillment — use button cards
❌ No separate cart page — cart is always a drawer
❌ No separate confirmation page — use modal
❌ No login wall for browsing or Click & Collect
❌ No empty lists without empty state component
❌ No API calls without loading state and error handling
❌ No raw price numbers — always formatMMK()
❌ No marketing/hero sections on the landing page
❌ No purple gradients or generic AI aesthetics
❌ No skipping mobile layout — test everything at 375px
```

---

## 16. Build Order

```
1. Products landing page          (first thing customer sees)
2. Product detail page            (options, add to cart)
3. Cart drawer                    (slide-in, always accessible)
4. Checkout page                  (single page — most complex)
5. Order confirmation modal       (end of checkout)
6. Guest order tracking page      (public)
7. Login + Register (onboarding)  (auth pages)
8. Account pages                  (history, addresses)
9. Admin layout + sidebar
10. Admin order queue
11. Admin payment verification    (highest priority admin screen)
12. Admin analytics dashboard
13. Admin product management
14. Admin categories + settings
```

---

## 17. Env Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
NEXT_PUBLIC_APP_NAME=EzyBuy
```

---

## 18. Quick Reference

```typescript
// Hooks
const { user, isAuthenticated, isAdmin, login, logout } = useAuth()
const { items, totalItems, subtotal, addItem, removeItem, clearCart } = useCart()

// Formatters
formatMMK(2500)          // "2,500 MMK"
formatDate(string)       // "Apr 17, 2026"
getOrderStatusConfig(s)  // { label, color }

// shadcn available
Button, Input, Label, Card, Form, Toast, Sheet,
Dialog, Select, Tabs, Table, Switch, Textarea,
Skeleton, Badge, Avatar, Separator, DropdownMenu
```

---

*EzyBuy Agent Instructions v2.0 — Myanmar Smart Store Ordering System*