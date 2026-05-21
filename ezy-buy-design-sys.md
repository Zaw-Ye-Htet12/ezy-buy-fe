# Design System
## EzyBuy — Frontend Design Language

---

## 1. Brand Colors

### Core Palette
```css
--brand-primary:   #e11d48   /* Rose red — primary CTA, active states */
--brand-light:     #fde6f3   /* Soft pink — backgrounds, hover fills */
--brand-dark:      #9f0f35   /* Dark rose — hover on primary buttons */
--brand-white:     #ffffff   /* White — cards, surfaces, inputs */
```

### Tailwind Custom Classes
```
bg-brand-primary    text-brand-primary    border-brand-primary
bg-brand-light      text-brand-light
bg-brand-dark       hover:bg-brand-dark
```

### Semantic Colors (use Tailwind defaults)
```
Success:   green-600 / bg-green-50 / text-green-800
Warning:   amber-500 / bg-amber-50 / text-amber-800
Error:     red-600   / bg-red-50   / text-red-800
Info:      blue-600  / bg-blue-50  / text-blue-800
Muted:     gray-400  / bg-gray-50  / text-gray-600
```

---

## 2. Typography

### Font
- **Family:** Inter (Google Fonts — already loaded in layout.tsx)
- **Fallback:** system-ui, sans-serif

### Scale
```
text-xs    — 12px — captions, badges, helper text
text-sm    — 14px — body secondary, form labels, table cells
text-base  — 16px — body primary, descriptions
text-lg    — 18px — section subheadings
text-xl    — 20px — card titles, page section titles
text-2xl   — 24px — page headings (mobile)
text-3xl   — 30px — page headings (desktop)
text-4xl   — 36px — hero headline
```

### Weights
```
font-normal  (400) — body text
font-medium  (500) — labels, nav links, badge text
font-semibold (600) — card titles, section headings
font-bold    (700) — page headings, price display, CTA text
```

### Usage Rules
- Page titles: `text-2xl md:text-3xl font-bold text-gray-900`
- Section titles: `text-xl font-semibold text-gray-800`
- Body: `text-base text-gray-600 leading-relaxed`
- Price: `text-xl font-bold text-brand-primary`
- Muted label: `text-sm text-gray-500`
- Error: `text-sm text-red-600`

---

## 3. Spacing

Use Tailwind spacing scale. Key values:
```
4px  = p-1   — tight internal padding
8px  = p-2   — small gaps
12px = p-3   — component internal padding
16px = p-4   — standard padding
20px = p-5   — medium sections
24px = p-6   — card padding
32px = p-8   — section padding
48px = p-12  — large sections
64px = p-16  — page top/bottom padding
```

---

## 4. Components

### Buttons

**Primary (rose red — main CTA):**
```jsx
<Button className="bg-brand-primary hover:bg-brand-dark text-white font-semibold h-11 px-6 rounded-lg">
  Add to Cart
</Button>
```

**Secondary (outlined):**
```jsx
<Button variant="outline" className="border-brand-primary text-brand-primary hover:bg-brand-light h-11 px-6">
  View Details
</Button>
```

**Ghost:**
```jsx
<Button variant="ghost" className="text-gray-600 hover:text-brand-primary hover:bg-brand-light">
  Cancel
</Button>
```

**Destructive:**
```jsx
<Button variant="destructive" className="h-11">
  Delete
</Button>
```

**Loading state (required on all async actions):**
```jsx
<Button disabled={isLoading} className="bg-brand-primary text-white h-11">
  {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
  {isLoading ? 'Processing...' : 'Place Order'}
</Button>
```

**Size rules:**
- Mobile CTAs: `h-12` (48px) — thumb-friendly
- Desktop buttons: `h-10` (40px)
- Icon buttons: `h-10 w-10`
- Full width on mobile: `w-full md:w-auto`

---

### Cards

**Product card:**
```jsx
<div className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
  <div className="aspect-square relative bg-gray-50">
    <Image src={imageUrl} alt={name} fill className="object-cover" />
  </div>
  <div className="p-4">
    <p className="text-sm text-gray-500 mb-1">{category}</p>
    <h3 className="font-semibold text-gray-900 line-clamp-2">{name}</h3>
    <p className="text-brand-primary font-bold text-lg mt-2">{formatMMK(price)}</p>
  </div>
</div>
```

**Info card (order summary, address, etc.):**
```jsx
<div className="bg-white rounded-xl border border-gray-200 p-5">
  {/* content */}
</div>
```

**Highlighted card (selected state):**
```jsx
<div className="bg-brand-light rounded-xl border-2 border-brand-primary p-5">
  {/* selected card */}
</div>
```

**Admin stat card:**
```jsx
<div className="bg-white rounded-xl border border-gray-100 p-5">
  <p className="text-sm text-gray-500 mb-1">{label}</p>
  <p className="text-3xl font-bold text-gray-900">{value}</p>
</div>
```

---

### Forms

**Input field:**
```jsx
<div className="space-y-1.5">
  <Label htmlFor="email" className="text-sm font-medium text-gray-700">
    Email address
  </Label>
  <Input
    id="email"
    type="email"
    placeholder="you@example.com"
    className="h-11 border-gray-200 focus:border-brand-primary focus:ring-brand-primary"
  />
  {error && <p className="text-sm text-red-600">{error}</p>}
</div>
```

**Form layout:**
```jsx
<form className="space-y-4">
  {/* fields */}
  <Button type="submit" className="w-full bg-brand-primary text-white h-12">
    Submit
  </Button>
</form>
```

---

### Order Status Badges

```jsx
const statusConfig = {
  pending:                        { label: 'Pending',                bg: 'bg-amber-50',  text: 'text-amber-800',  dot: 'bg-amber-500' },
  pending_payment_verification:   { label: 'Awaiting Payment',       bg: 'bg-blue-50',   text: 'text-blue-800',   dot: 'bg-blue-500' },
  confirmed:                      { label: 'Confirmed',              bg: 'bg-green-50',  text: 'text-green-800',  dot: 'bg-green-500' },
  preparing:                      { label: 'Preparing',              bg: 'bg-orange-50', text: 'text-orange-800', dot: 'bg-orange-500' },
  ready:                          { label: 'Ready',                  bg: 'bg-teal-50',   text: 'text-teal-800',   dot: 'bg-teal-500' },
  out_for_delivery:               { label: 'Out for Delivery',       bg: 'bg-purple-50', text: 'text-purple-800', dot: 'bg-purple-500' },
  delivered:                      { label: 'Delivered',              bg: 'bg-green-50',  text: 'text-green-800',  dot: 'bg-green-600' },
  cancelled:                      { label: 'Cancelled',              bg: 'bg-red-50',    text: 'text-red-800',    dot: 'bg-red-500' },
}

// Usage:
<span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
  <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
  {config.label}
</span>
```

---

### Fulfillment Selector

Two large tappable card options — never use radio buttons:

```jsx
<div className="grid grid-cols-2 gap-3">
  {/* Selected */}
  <button
    onClick={() => setType('click_and_collect')}
    className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-brand-primary bg-brand-light text-center"
  >
    <Store className="h-6 w-6 text-brand-primary" />
    <span className="font-semibold text-sm text-brand-primary">Click & Collect</span>
    <span className="text-xs text-rose-400">Free · Pick up at store</span>
  </button>
  {/* Unselected */}
  <button
    onClick={() => setType('home_delivery')}
    className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-200 bg-white text-center hover:border-brand-primary hover:bg-brand-light transition-colors"
  >
    <Truck className="h-6 w-6 text-gray-400" />
    <span className="font-semibold text-sm text-gray-700">Home Delivery</span>
    <span className="text-xs text-gray-400">Nearby areas · fee applies</span>
  </button>
</div>
```

---

### Payment Method Selector

```jsx
<button
  onClick={() => setMethod(account.paymentMethod)}
  className={`w-full flex items-center gap-3 p-4 rounded-xl border transition-colors text-left ${
    selected === account.paymentMethod
      ? 'border-2 border-brand-primary bg-brand-light'
      : 'border border-gray-200 hover:border-brand-primary hover:bg-brand-light'
  }`}
>
  <img src={account.qrCodeImageUrl || '/icons/payment.png'} className="w-10 h-10 rounded-lg object-contain" />
  <div>
    <p className="font-semibold text-sm text-gray-900">{paymentMethodLabel(account.paymentMethod)}</p>
    <p className="text-xs text-gray-500">{account.accountNumber}</p>
  </div>
  {selected === account.paymentMethod && (
    <Check className="h-4 w-4 text-brand-primary ml-auto" />
  )}
</button>
```

---

### Status Step Tracker

```jsx
const steps = ['Order Placed', 'Payment Verified', 'Preparing', 'Ready', 'Delivered']

<div className="flex items-center gap-0">
  {steps.map((step, index) => {
    const isCompleted = currentStepIndex > index
    const isCurrent = currentStepIndex === index
    return (
      <div key={step} className="flex items-center">
        <div className="flex flex-col items-center gap-1">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
            isCompleted ? 'bg-brand-primary text-white' :
            isCurrent ? 'bg-brand-light border-2 border-brand-primary text-brand-primary' :
            'bg-gray-100 text-gray-400'
          }`}>
            {isCompleted ? <Check className="h-4 w-4" /> : index + 1}
          </div>
          <span className={`text-xs text-center w-16 ${isCurrent ? 'text-brand-primary font-medium' : 'text-gray-400'}`}>
            {step}
          </span>
        </div>
        {index < steps.length - 1 && (
          <div className={`h-0.5 w-8 -mt-5 ${isCompleted ? 'bg-brand-primary' : 'bg-gray-200'}`} />
        )}
      </div>
    )
  })}
</div>
```

---

### File Upload (Payment Slip)

```jsx
<div
  onClick={() => inputRef.current?.click()}
  className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
    file ? 'border-brand-primary bg-brand-light' : 'border-gray-300 hover:border-brand-primary hover:bg-brand-light'
  }`}
>
  {file ? (
    <div className="flex flex-col items-center gap-2">
      <img src={preview} className="h-32 object-contain rounded-lg" />
      <p className="text-sm font-medium text-brand-primary">{file.name}</p>
      <p className="text-xs text-gray-500">Tap to change</p>
    </div>
  ) : (
    <div className="flex flex-col items-center gap-3">
      <Upload className="h-10 w-10 text-gray-400" />
      <p className="font-medium text-gray-700">Upload payment slip</p>
      <p className="text-sm text-gray-500">JPEG or PNG · max 5MB</p>
    </div>
  )}
  <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
</div>
```

---

### Empty States

```jsx
<div className="flex flex-col items-center justify-center py-16 text-center">
  <div className="w-16 h-16 bg-brand-light rounded-full flex items-center justify-center mb-4">
    <ShoppingBag className="h-8 w-8 text-brand-primary" />
  </div>
  <h3 className="text-lg font-semibold text-gray-900 mb-2">No orders yet</h3>
  <p className="text-gray-500 text-sm mb-6 max-w-xs">
    You haven't placed any orders. Start browsing our products.
  </p>
  <Button asChild className="bg-brand-primary text-white">
    <Link href="/products">Browse Products</Link>
  </Button>
</div>
```

---

### Loading Skeletons

```jsx
import { Skeleton } from '@/components/ui/skeleton'

// Product card skeleton
<div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
  <Skeleton className="aspect-square w-full" />
  <div className="p-4 space-y-2">
    <Skeleton className="h-4 w-20" />
    <Skeleton className="h-5 w-full" />
    <Skeleton className="h-6 w-24" />
  </div>
</div>

// Page loading
<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
  {Array.from({ length: 8 }).map((_, i) => (
    <ProductCardSkeleton key={i} />
  ))}
</div>
```

---

### Toast Notifications

Always use toasts for user feedback — never inline success messages:

```jsx
import { useToast } from '@/components/ui/use-toast'

const { toast } = useToast()

// Success
toast({ title: 'Order placed', description: 'Your order has been submitted.' })

// Error
toast({ title: 'Something went wrong', description: error.message, variant: 'destructive' })

// Payment slip
toast({ title: 'Slip uploaded', description: 'Awaiting admin verification.' })
```

---

## 5. Layout Patterns

### Page Container
```jsx
<div className="container mx-auto px-4 py-8 max-w-6xl">
  {/* content */}
</div>
```

### Two-column layout (content + sidebar)
```jsx
<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
  <div className="lg:col-span-2">{/* main */}</div>
  <div className="lg:col-span-1">{/* sidebar */}</div>
</div>
```

### Product grid
```jsx
<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
  {products.map(p => <ProductCard key={p.id} product={p} />)}
</div>
```

### Mobile bottom CTA bar
```jsx
<div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 md:hidden z-40">
  <Button className="w-full bg-brand-primary text-white h-12 font-semibold">
    Proceed to Checkout — {formatMMK(subtotal)}
  </Button>
</div>
```

---

## 6. Admin Layout

### Admin Sidebar
```jsx
const adminNav = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/orders', label: 'Orders', icon: Package, badge: pendingCount },
  { href: '/admin/payments', label: 'Payments', icon: CreditCard, badge: pendingPayments },
  { href: '/admin/products', label: 'Products', icon: ShoppingBag },
  { href: '/admin/categories', label: 'Categories', icon: Tag },
  { href: '/admin/customers', label: 'Customers', icon: Users },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
]
```

Admin sidebar uses `w-64` fixed sidebar on desktop, Sheet drawer on mobile.

---

## 7. Utility Functions

### Format MMK
```typescript
export const formatMMK = (amount: number): string =>
  new Intl.NumberFormat('en-US').format(amount) + ' MMK'
// 2500 → "2,500 MMK"
```

### Format date
```typescript
export const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
// "Apr 9, 2026"
```

### Payment method label
```typescript
const labels: Record<string, string> = {
  kbz_pay: 'KBZPay',
  wave_money: 'Wave Money',
  aya_pay: 'AYA Pay',
  cb_pay: 'CB Pay',
  bank_transfer: 'Bank Transfer',
  other: 'Other',
}
```

---

## 8. Do / Don't

### Do
```
✅ Use brand-primary (#e11d48) for all primary CTAs
✅ Use brand-light (#fde6f3) for hover fills and backgrounds
✅ Format all prices as "X,XXX MMK"
✅ Show loading spinners on all async actions
✅ Show toasts for all success and error feedback
✅ Use Next.js <Image /> for all product images
✅ Use large tap targets (min h-11) on mobile
✅ Validate forms before API calls with Zod
✅ Handle API errors gracefully — show toast, not crash
✅ Use skeleton loaders while data is loading
```

### Don't
```
❌ Never use inline styles — use Tailwind classes only
❌ Never use any TypeScript type
❌ Never hardcode API URLs — use NEXT_PUBLIC_API_URL
❌ Never store tokens anywhere except localStorage
❌ Never show raw API error objects to users
❌ Never use radio buttons for fulfillment selection — use card buttons
❌ Never leave empty states blank — always add CTA
❌ Never forget mobile layout — always test at 375px
❌ Never put sensitive data in URL params
❌ Never call API without loading and error handling
```

---

## 9. Component Naming Conventions

```
ProductCard.tsx         — single product card
ProductGrid.tsx         — grid of ProductCards
ProductCardSkeleton.tsx — loading skeleton for ProductCard
OrderCard.tsx           — single order summary card
OrderStatusBadge.tsx    — status colored badge
OrderStatusTracker.tsx  — visual step tracker
FulfillmentSelector.tsx — Click & Collect / Home Delivery picker
PaymentMethodSelector.tsx — payment method picker
SlipUploadArea.tsx      — payment slip drag-drop upload
AddressCard.tsx         — saved address display card
CartItem.tsx            — single cart item row
CartSummary.tsx         — subtotal + checkout button
ProtectedRoute.tsx      — auth guard wrapper
AdminOrderRow.tsx       — order row in admin table
SlipVerificationCard.tsx — admin payment slip review
```

---

## 10. Responsive Breakpoints

```
Mobile:   default    (375px+)  — single column, bottom CTAs
Tablet:   md (768px) — 2-col layouts start
Desktop:  lg (1024px) — sidebar layouts, 4-col product grid
Wide:     xl (1280px) — max container width kicks in
```

All pages must be fully functional and visually correct at all four breakpoints.