<?php

namespace App\Http\Controllers;

use App\Models\Coupon;
use App\Models\InventoryLog;
use App\Models\Invoice;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use App\Services\MailService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    protected $mailService;

    public function __construct(MailService $mailService)
    {
        $this->mailService = $mailService;
    }

    public function checkout(Request $request)
    {
        $validated = $request->validate([
            'customer_name' => 'required|string',
            'customer_email' => 'required|email',
            'customer_phone' => 'required|string',
            'shipping_address' => 'required|array',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'coupon_code' => 'nullable|string',
            'payment_method' => 'required|string', // 'upi', 'razorpay', 'cod'
            'user_id' => 'nullable|integer',
            'password' => 'nullable|string|min:6',
        ]);

        $subtotal = 0.0;
        $orderItemsData = [];

        foreach ($validated['items'] as $item) {
            $product = Product::findOrFail($item['product_id']);
            $qty = intval($item['quantity']);
            $itemTotal = $product->price * $qty;
            $subtotal += $itemTotal;

            // Deduct stock & log inventory
            $oldStock = $product->stock_quantity;
            $newStock = max(0, $oldStock - $qty);
            $product->update(['stock_quantity' => $newStock]);

            InventoryLog::create([
                'product_id' => $product->id,
                'change_type' => 'sale',
                'quantity_change' => -$qty,
                'previous_stock' => $oldStock,
                'new_stock' => $newStock,
                'reason' => 'Customer online purchase',
                'created_by' => 'storefront',
            ]);

            $orderItemsData[] = [
                'product_id' => $product->id,
                'product_name' => $product->title,
                'sku' => $product->sku,
                'unit_price' => $product->price,
                'quantity' => $qty,
                'total_price' => $itemTotal,
                'image_url' => $product->images->first()->image_url ?? null,
            ];
        }

        // Apply discount if coupon present
        $discountAmount = 0.0;
        if (!empty($validated['coupon_code'])) {
            $coupon = Coupon::where('code', strtoupper($validated['coupon_code']))
                ->where('is_active', true)
                ->first();
            if ($coupon && $subtotal >= $coupon->min_order_amount) {
                if ($coupon->discount_type === 'percent') {
                    $discountAmount = ($subtotal * $coupon->discount_value) / 100.0;
                    if ($coupon->max_discount && $discountAmount > $coupon->max_discount) {
                        $discountAmount = $coupon->max_discount;
                    }
                } else {
                    $discountAmount = min($subtotal, $coupon->discount_value);
                }
                $coupon->increment('usage_count');
            }
        }

        // Shipping calculation: Free above ₹1,499
        $shippingFee = ($subtotal - $discountAmount) >= 1499 ? 0.0 : 99.0;
        $taxAmount = round(($subtotal - $discountAmount) * 0.03, 2); // 3% GST on jewelry in India
        $totalAmount = ($subtotal - $discountAmount) + $shippingFee + $taxAmount;

        $user = $request->user();
        $token = null;

        if (!$user) {
            $existingUser = User::where('email', $validated['customer_email'])->first();
            if ($existingUser) {
                $user = $existingUser;
                $token = $user->createToken('auth_token')->plainTextToken;
            } elseif (!empty($validated['password'])) {
                $user = User::create([
                    'name' => $validated['customer_name'],
                    'email' => $validated['customer_email'],
                    'phone' => $validated['customer_phone'] ?? null,
                    'password' => Hash::make($validated['password']),
                    'role' => 'customer',
                    'address_line1' => $validated['shipping_address']['address_line1'] ?? null,
                    'city' => $validated['shipping_address']['city'] ?? null,
                    'state' => $validated['shipping_address']['state'] ?? null,
                    'pincode' => $validated['shipping_address']['pincode'] ?? null,
                ]);
                $token = $user->createToken('auth_token')->plainTextToken;
            }
        }

        $userId = $user ? $user->id : ($validated['user_id'] ?? null);
        $orderNumber = 'EST-ORD-' . date('Y') . '-' . strtoupper(Str::random(6));

        $order = Order::create([
            'order_number' => $orderNumber,
            'user_id' => $userId,
            'customer_name' => $validated['customer_name'],
            'customer_email' => $validated['customer_email'],
            'customer_phone' => $validated['customer_phone'],
            'shipping_address' => $validated['shipping_address'],
            'subtotal' => $subtotal,
            'discount_amount' => $discountAmount,
            'tax_amount' => $taxAmount,
            'shipping_fee' => $shippingFee,
            'total_amount' => $totalAmount,
            'coupon_code' => $validated['coupon_code'] ?? null,
            'payment_method' => $validated['payment_method'],
            'payment_status' => $validated['payment_method'] === 'cod' ? 'pending' : 'paid',
            'order_status' => 'processing',
            'tracking_number' => 'BLUEDART-' . rand(100000, 999999),
        ]);

        foreach ($orderItemsData as $itemData) {
            $itemData['order_id'] = $order->id;
            OrderItem::create($itemData);
        }

        // Generate Invoice
        $invoice = Invoice::create([
            'invoice_number' => 'EST-INV-' . date('Y') . '-' . rand(10000, 99999),
            'order_id' => $order->id,
            'invoice_date' => now()->toDateString(),
            'due_date' => now()->addDays(7)->toDateString(),
            'subtotal' => $subtotal,
            'tax_amount' => $taxAmount,
            'discount_amount' => $discountAmount,
            'grand_total' => $totalAmount,
            'status' => $order->payment_status === 'paid' ? 'paid' : 'issued',
        ]);

        // Send Email Confirmation
        $this->mailService->sendOrderConfirmationEmail($order->load('items'));

        return response()->json([
            'success' => true,
            'message' => 'Order placed successfully! Confirmation email has been sent.',
            'order' => $order->load(['items', 'invoice']),
            'user' => $user,
            'token' => $token,
        ], 201);
    }

    /**
     * Get orders specifically for the logged in user or customer email
     */
    public function userOrders(Request $request)
    {
        $user = $request->user();
        $email = $request->input('email');
        $userId = $request->input('user_id');

        $query = Order::with(['items', 'invoice'])->latest();

        if ($user) {
            $query->where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                  ->orWhere('customer_email', $user->email);
            });
        } elseif ($email) {
            $query->where('customer_email', $email);
        } elseif ($userId) {
            $query->where('user_id', $userId);
        } else {
            return response()->json([
                'success' => true,
                'data' => [],
                'total' => 0,
                'message' => 'No active user session or email provided.'
            ]);
        }

        $orders = $query->get();

        return response()->json([
            'success' => true,
            'data' => $orders,
            'total' => $orders->count(),
        ]);
    }

    public function index(Request $request)
    {
        $query = Order::with(['items', 'invoice'])->latest();

        if ($request->user() && !$request->user()->isAdmin()) {
            $query->where('user_id', $request->user()->id);
        } elseif ($request->has('customer_email')) {
            $query->where('customer_email', $request->customer_email);
        }

        if ($request->has('status') && $request->status !== 'all') {
            $query->where('order_status', $request->status);
        }

        if ($request->has('q') && $request->q) {
            $term = $request->q;
            $query->where(function ($q) use ($term) {
                $q->where('order_number', 'like', "%{$term}%")
                  ->orWhere('customer_name', 'like', "%{$term}%")
                  ->orWhere('customer_email', 'like', "%{$term}%");
            });
        }

        $orders = $query->paginate(20);

        return response()->json([
            'success' => true,
            'data' => $orders->items(),
            'total' => $orders->total(),
            'current_page' => $orders->currentPage(),
            'last_page' => $orders->lastPage(),
        ]);
    }

    public function show($idOrNumber)
    {
        $order = Order::with(['items', 'invoice', 'user'])
            ->where('id', $idOrNumber)
            ->orWhere('order_number', $idOrNumber)
            ->firstOrFail();

        return response()->json(['success' => true, 'order' => $order]);
    }

    public function updateStatus(Request $request, $id)
    {
        $order = Order::findOrFail($id);
        $validated = $request->validate([
            'order_status' => 'sometimes|in:pending,processing,shipped,delivered,cancelled',
            'payment_status' => 'sometimes|in:pending,paid,failed,refunded',
            'tracking_number' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $order->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Order status updated successfully',
            'order' => $order->fresh(['items', 'invoice']),
        ]);
    }
}
