<?php

use App\Http\Controllers\AdminDashboardController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CouponController;
use App\Http\Controllers\InventoryController;
use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ReviewController;
use Illuminate\Support\Facades\Route;

// ==========================================
// 1. PUBLIC AUTH & RECOVERY ROUTES
// ==========================================
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/google', [AuthController::class, 'googleLogin']);
    Route::post('/check-email', [AuthController::class, 'checkEmail']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::put('/profile', [AuthController::class, 'updateProfile']);
    });
});

// ==========================================
// 2. STOREFRONT PUBLIC CATALOG & CHECKOUT
// ==========================================
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{idOrSlug}', [ProductController::class, 'show']);
Route::post('/products/{id}/reviews', [ReviewController::class, 'store']);

Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/collections', [CategoryController::class, 'collections']);
Route::get('/banners', [CategoryController::class, 'banners']);
Route::get('/stores', [CategoryController::class, 'stores']);

Route::post('/coupons/apply', [CouponController::class, 'apply']);
Route::post('/checkout', [OrderController::class, 'checkout']);
Route::get('/user/orders', [OrderController::class, 'userOrders']);
Route::get('/orders/{idOrNumber}', [OrderController::class, 'show']);

// ==========================================
// 3. ADMIN MANAGEMENT & FINANCIAL INVOICING SUITE
// ==========================================
Route::prefix('admin')->group(function () {
    Route::get('/dashboard/stats', [AdminDashboardController::class, 'stats']);

    // Products Management
    Route::get('/products', [ProductController::class, 'index']);
    Route::post('/products', [ProductController::class, 'store']);
    Route::put('/products/{id}', [ProductController::class, 'update']);
    Route::delete('/products/{id}', [ProductController::class, 'destroy']);

    // Inventory & Stock Management
    Route::get('/inventory', [InventoryController::class, 'index']);
    Route::post('/inventory/{id}/adjust', [InventoryController::class, 'adjustStock']);
    Route::get('/inventory/logs', [InventoryController::class, 'logs']);

    // Order Fulfillment & Tracking
    Route::get('/orders', [OrderController::class, 'index']);
    Route::put('/orders/{id}/status', [OrderController::class, 'updateStatus']);

    // Finance & Invoicing
    Route::get('/invoices', [InvoiceController::class, 'index']);
    Route::get('/invoices/{idOrNumber}', [InvoiceController::class, 'show']);
    Route::post('/invoices/{id}/send-email', [InvoiceController::class, 'sendEmail']);

    // Promotions & Coupons
    Route::get('/coupons', [CouponController::class, 'index']);
    Route::post('/coupons', [CouponController::class, 'store']);
});
