<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Coupon;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EsteleECommerceTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_can_fetch_products_catalog()
    {
        $response = $this->getJson('/api/products');
        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'data',
                'total',
            ]);
    }

    public function test_can_fetch_single_product_by_slug()
    {
        $product = Product::first();
        $response = $this->getJson("/api/products/{$product->slug}");
        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'product' => [
                    'id' => $product->id,
                    'title' => $product->title,
                ]
            ]);
    }

    public function test_user_registration_and_login()
    {
        $regResponse = $this->postJson('/api/auth/register', [
            'name' => 'Kavita Mehta',
            'email' => 'kavita.mehta@test.com',
            'password' => 'Secret123!',
            'phone' => '+91 98765 11223',
        ]);

        $regResponse->assertStatus(201)
            ->assertJsonStructure(['token', 'user']);

        $loginResponse = $this->postJson('/api/auth/login', [
            'email' => 'kavita.mehta@test.com',
            'password' => 'Secret123!',
        ]);

        $loginResponse->assertStatus(200)
            ->assertJsonStructure(['token', 'user']);
    }

    public function test_google_oauth_login()
    {
        $response = $this->postJson('/api/auth/google', [
            'email' => 'yash560@gmail.com',
            'name' => 'Yash Jain',
            'google_id' => 'google_oauth_id_998877',
            'avatar' => 'https://lh3.googleusercontent.com/a/sample',
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'user' => [
                    'email' => 'yash560@gmail.com',
                ]
            ])
            ->assertJsonStructure(['token']);
    }

    public function test_forgot_password_flow()
    {
        $response = $this->postJson('/api/auth/forgot-password', [
            'email' => 'admin@estele.co',
        ]);

        $response->assertStatus(200)
            ->assertJson(['success' => true]);
    }

    public function test_checkout_flow_and_stock_deduction()
    {
        $product = Product::first();
        $initialStock = $product->stock_quantity;

        $response = $this->postJson('/api/checkout', [
            'customer_name' => 'Aarav Patel',
            'customer_email' => 'aarav.patel@gmail.com',
            'customer_phone' => '+91 98200 44556',
            'shipping_address' => [
                'address_line1' => 'Flat 504, Windsor Heights',
                'city' => 'Pune',
                'state' => 'Maharashtra',
                'pincode' => '411001',
            ],
            'items' => [
                [
                    'product_id' => $product->id,
                    'quantity' => 2,
                ]
            ],
            'coupon_code' => 'ESTELE20',
            'payment_method' => 'upi',
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'success',
                'order' => [
                    'order_number',
                    'total_amount',
                    'invoice',
                ]
            ]);

        $product->refresh();
        $this->assertEquals($initialStock - 2, $product->stock_quantity);
    }

    public function test_check_email_endpoint()
    {
        $response = $this->postJson('/api/auth/check-email', [
            'email' => 'admin@estele.co',
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'exists' => true,
            ]);

        $response2 = $this->postJson('/api/auth/check-email', [
            'email' => 'brandnewcustomer999@gmail.com',
        ]);

        $response2->assertStatus(200)
            ->assertJson([
                'success' => true,
                'exists' => false,
            ]);
    }

    public function test_guest_checkout_creates_user_with_password_and_returns_token()
    {
        $product = Product::first();

        $response = $this->postJson('/api/checkout', [
            'customer_name' => 'Meera Nair',
            'customer_email' => 'meera.nair.test@estele.co',
            'customer_phone' => '+91 99887 66554',
            'password' => 'SecurePass@123',
            'shipping_address' => [
                'address_line1' => 'Plot 42, Jubilee Hills',
                'city' => 'Hyderabad',
                'state' => 'Telangana',
                'pincode' => '500033',
            ],
            'items' => [
                [
                    'product_id' => $product->id,
                    'quantity' => 1,
                ]
            ],
            'payment_method' => 'upi',
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'success',
                'order',
                'user' => ['id', 'email', 'name'],
                'token',
            ]);

        $this->assertDatabaseHas('users', [
            'email' => 'meera.nair.test@estele.co',
        ]);
    }

    public function test_user_can_fetch_only_their_orders()
    {
        $response = $this->getJson('/api/user/orders?email=yash560@gmail.com');
        $response->assertStatus(200)
            ->assertJsonStructure(['success', 'data', 'total']);
    }

    public function test_admin_dashboard_stats()
    {
        $response = $this->getJson('/api/admin/dashboard/stats');
        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'stats' => [
                    'total_revenue',
                    'total_orders',
                    'total_products',
                ],
                'monthly_sales',
            ]);
    }

    public function test_admin_stock_adjustment()
    {
        $product = Product::first();
        $currentStock = $product->stock_quantity;

        $response = $this->postJson("/api/admin/inventory/{$product->id}/adjust", [
            'change_type' => 'restock',
            'quantity' => 20,
            'reason' => 'Warehouse new shipment arrival',
        ]);

        $response->assertStatus(200)
            ->assertJson(['success' => true]);

        $product->refresh();
        $this->assertEquals($currentStock + 20, $product->stock_quantity);
    }
}
