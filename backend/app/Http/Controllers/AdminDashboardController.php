<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminDashboardController extends Controller
{
    public function stats()
    {
        $totalRevenue = Order::where('payment_status', 'paid')->sum('total_amount');
        $totalOrders = Order::count();
        $pendingOrders = Order::where('order_status', 'processing')->orWhere('order_status', 'pending')->count();
        $totalProducts = Product::count();
        $lowStockCount = Product::whereRaw('stock_quantity <= low_stock_threshold')->count();
        $totalCustomers = User::where('role', 'customer')->count();

        // Today's Sales
        $todayRevenue = Order::where('payment_status', 'paid')
            ->whereDate('created_at', today())
            ->sum('total_amount');

        // Recent Orders
        $recentOrders = Order::with('items')->latest()->take(6)->get();

        // Top Selling Products
        $topProducts = Product::with(['images' => function($q) { $q->take(1); }])
            ->where('is_bestseller', true)
            ->take(5)
            ->get();

        // Monthly sales mock / aggregate
        $monthlySales = [
            ['month' => 'Jan', 'sales' => 142000],
            ['month' => 'Feb', 'sales' => 189000],
            ['month' => 'Mar', 'sales' => 245000],
            ['month' => 'Apr', 'sales' => 210000],
            ['month' => 'May', 'sales' => 320000],
            ['month' => 'Jun', 'sales' => 290000],
            ['month' => 'Jul', 'sales' => 410000],
            ['month' => 'Aug', 'sales' => 485000],
        ];

        return response()->json([
            'success' => true,
            'stats' => [
                'total_revenue' => round($totalRevenue, 2),
                'today_revenue' => round($todayRevenue, 2),
                'total_orders' => $totalOrders,
                'pending_orders' => $pendingOrders,
                'total_products' => $totalProducts,
                'low_stock_count' => $lowStockCount,
                'total_customers' => $totalCustomers,
            ],
            'recent_orders' => $recentOrders,
            'top_products' => $topProducts,
            'monthly_sales' => $monthlySales,
        ]);
    }
}
