<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Collection;
use App\Models\Coupon;
use App\Models\InventoryLog;
use App\Models\Invoice;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\Review;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class EsteleCatalogSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create Default Users
        $admin = User::firstOrCreate(
            ['email' => 'admin@estele.co'],
            [
                'name' => 'Estele Executive Admin',
                'password' => Hash::make('Admin@12345'),
                'role' => 'admin',
                'phone' => '+91 98765 43210',
                'city' => 'Mumbai',
                'state' => 'Maharashtra',
                'pincode' => '400001',
            ]
        );

        $demoUser = User::firstOrCreate(
            ['email' => 'yash560@gmail.com'],
            [
                'name' => 'Yash Jain',
                'password' => Hash::make('Password@123'),
                'role' => 'customer',
                'phone' => '+91 99887 76655',
                'address_line1' => 'Flat 402, Royal Palms',
                'city' => 'Bengaluru',
                'state' => 'Karnataka',
                'pincode' => '560001',
            ]
        );

        // 2. Ingest Collections
        $collectionsPath = base_path('../data/collections.json');
        if (file_exists($collectionsPath)) {
            $collectionsData = json_decode(file_get_contents($collectionsPath), true);
            foreach ($collectionsData as $col) {
                Collection::updateOrCreate(
                    ['slug' => $col['slug']],
                    [
                        'title' => $col['title'],
                        'description' => $col['description'] ?? '',
                        'banner_image' => $col['image'] ?? '',
                        'badge' => $col['badge'] ?? null,
                        'is_featured' => true,
                    ]
                );
            }
        }

        // 3. Ingest Categories
        $categoriesMap = [
            'Earrings' => 'https://cdn.shopify.com/s/files/1/2436/4429/products/491-710-3ER.jpg',
            'Necklaces' => 'https://cdn.shopify.com/s/files/1/2436/4429/products/GAN-07_DEITY_1_344decd0-058b-4aed-92f0-35797ec801f1.jpg',
            'Rings' => 'https://cdn.shopify.com/s/files/1/2436/4429/files/1_c6187433-84a4-47f1-8c52-105b1ff904ba.jpg',
            'Bracelets' => 'https://cdn.shopify.com/s/files/1/2436/4429/files/Let_Your_Jewellery_Talk-02_4c15a2c9-d33b-4e88-b4e7-9c7cfc3b6d98.jpg',
            'Pendant Sets' => 'https://estele.co/cdn/shop/files/Hasli_Collection_Banner-2_jpg.jpg',
            'Deities' => 'https://cdn.shopify.com/s/files/1/2436/4429/products/GAN-07_DEITY_1_344decd0-058b-4aed-92f0-35797ec801f1.jpg',
            'Jewelry' => 'https://estele.co/cdn/shop/files/banner.jpg_3.jpg',
        ];

        foreach ($categoriesMap as $name => $img) {
            Category::updateOrCreate(
                ['slug' => Str::slug($name)],
                [
                    'name' => $name,
                    'description' => "Explore our hand-crafted luxury {$name} collection.",
                    'image_url' => $img,
                ]
            );
        }

        // 4. Ingest Products
        $productsPath = base_path('../data/products.json');
        if (file_exists($productsPath)) {
            $productsData = json_decode(file_get_contents($productsPath), true);
            $seenSkus = [];
            foreach ($productsData as $p) {
                $categorySlug = Str::slug($p['category'] ?? 'Jewelry');
                $category = Category::where('slug', $categorySlug)->first() ?? Category::first();

                $rawSku = $p['sku'] ?? ('EST-' . $p['id']);
                if (isset($seenSkus[$rawSku])) {
                    $sku = $rawSku . '-' . $p['id'];
                } else {
                    $sku = $rawSku;
                }
                $seenSkus[$sku] = true;

                $product = Product::updateOrCreate(
                    ['slug' => $p['slug']],
                    [
                        'title' => $p['title'],
                        'sku' => $sku,
                        'category_id' => $category->id ?? null,
                        'category_name' => $p['category'] ?? 'Jewelry',
                        'price' => $p['price'],
                        'compare_at_price' => $p['compare_at_price'] ?? ($p['price'] * 1.5),
                        'discount_percent' => $p['discount_percent'] ?? 20,
                        'stock_quantity' => $p['stock_quantity'] ?? 45,
                        'low_stock_threshold' => 5,
                        'rating' => $p['rating'] ?? 4.85,
                        'reviews_count' => $p['reviews_count'] ?? 24,
                        'material' => $p['material'] ?? 'High-Grade Alloy / Brass',
                        'plating' => $p['plating'] ?? '24Kt Gold Plated',
                        'occasion' => $p['occasion'] ?? 'Festive & Wedding',
                        'stone_type' => $p['stone_type'] ?? 'Austrian Crystals / Cubic Zirconia',
                        'care_instructions' => $p['care_instructions'] ?? 'Avoid direct contact with perfumes, sprays, and water.',
                        'tags' => $p['tags'] ?? [],
                        'is_featured' => $p['is_featured'] ?? false,
                        'is_bestseller' => $p['is_bestseller'] ?? false,
                        'is_new_arrival' => $p['is_new_arrival'] ?? false,
                        'is_active' => true,
                        'description' => $p['description'] ?? '',
                        'body_html' => $p['body_html'] ?? '',
                    ]
                );

                // Add Images
                if (!empty($p['images'])) {
                    foreach ($p['images'] as $idx => $imgUrl) {
                        ProductImage::updateOrCreate(
                            ['product_id' => $product->id, 'image_url' => $imgUrl],
                            ['position' => $idx, 'alt_text' => $product->title]
                        );
                    }
                }

                // Add Initial Stock Log
                InventoryLog::create([
                    'product_id' => $product->id,
                    'change_type' => 'restock',
                    'quantity_change' => 50,
                    'previous_stock' => 0,
                    'new_stock' => 50,
                    'reason' => 'Initial catalog provisioning',
                    'created_by' => 'system',
                ]);

                // Sample reviews for first 10 products
                if ($product->id <= 10) {
                    Review::create([
                        'product_id' => $product->id,
                        'user_id' => $demoUser->id,
                        'user_name' => 'Priya Sharma',
                        'rating' => 5,
                        'title' => 'Stunning quality and finish!',
                        'comment' => 'The gold plating looks so premium and luxurious. Got so many compliments at my family wedding!',
                        'is_verified_purchase' => true,
                        'status' => 'approved',
                    ]);
                    Review::create([
                        'product_id' => $product->id,
                        'user_id' => $demoUser->id,
                        'user_name' => 'Ananya Verma',
                        'rating' => 5,
                        'title' => 'Lightweight and gorgeous',
                        'comment' => 'Very comfortable to wear all day long without any irritation. 100% skin friendly!',
                        'is_verified_purchase' => true,
                        'status' => 'approved',
                    ]);
                }
            }
        }

        // 5. Create Promo Coupons
        $coupons = [
            [
                'code' => 'ESTELE20',
                'discount_type' => 'percent',
                'discount_value' => 20.00,
                'min_order_amount' => 999.00,
                'max_discount' => 500.00,
                'usage_limit' => 1000,
                'is_active' => true,
            ],
            [
                'code' => 'RAKHI50',
                'discount_type' => 'percent',
                'discount_value' => 50.00,
                'min_order_amount' => 1999.00,
                'max_discount' => 1500.00,
                'usage_limit' => 500,
                'is_active' => true,
            ],
            [
                'code' => 'PREPAID5',
                'discount_type' => 'percent',
                'discount_value' => 5.00,
                'min_order_amount' => 499.00,
                'max_discount' => 200.00,
                'usage_limit' => 5000,
                'is_active' => true,
            ],
            [
                'code' => 'WELCOME500',
                'discount_type' => 'fixed',
                'discount_value' => 500.00,
                'min_order_amount' => 2499.00,
                'max_discount' => 500.00,
                'usage_limit' => 100,
                'is_active' => true,
            ],
        ];

        foreach ($coupons as $cp) {
            Coupon::updateOrCreate(['code' => $cp['code']], $cp);
        }

        // 6. Create Seed Orders & Invoices for Admin Dashboard demo
        $sampleProducts = Product::take(4)->get();
        if ($sampleProducts->count() >= 2) {
            $ordersSeed = [
                [
                    'order_number' => 'EST-ORD-2026-8941',
                    'user_id' => $demoUser->id,
                    'customer_name' => 'Meera Kapoor',
                    'customer_email' => 'meera.k@gmail.com',
                    'customer_phone' => '+91 98201 12345',
                    'shipping_address' => [
                        'address_line1' => 'B-702, Oberoi Sky City',
                        'city' => 'Mumbai',
                        'state' => 'Maharashtra',
                        'pincode' => '400066',
                    ],
                    'subtotal' => 3499.00,
                    'discount_amount' => 699.80,
                    'tax_amount' => 84.00,
                    'shipping_fee' => 0.00,
                    'total_amount' => 2883.20,
                    'coupon_code' => 'ESTELE20',
                    'payment_method' => 'upi',
                    'payment_status' => 'paid',
                    'order_status' => 'delivered',
                    'tracking_number' => 'DTDC-88492019',
                ],
                [
                    'order_number' => 'EST-ORD-2026-8942',
                    'user_id' => $demoUser->id,
                    'customer_name' => 'Rohan Sen',
                    'customer_email' => 'rohan.sen@gmail.com',
                    'customer_phone' => '+91 97482 99001',
                    'shipping_address' => [
                        'address_line1' => '14/B, Salt Lake Sector 5',
                        'city' => 'Kolkata',
                        'state' => 'West Bengal',
                        'pincode' => '700091',
                    ],
                    'subtotal' => 1749.50,
                    'discount_amount' => 0.00,
                    'tax_amount' => 52.50,
                    'shipping_fee' => 0.00,
                    'total_amount' => 1802.00,
                    'coupon_code' => null,
                    'payment_method' => 'razorpay',
                    'payment_status' => 'paid',
                    'order_status' => 'shipped',
                    'tracking_number' => 'BLUEDART-991204',
                ],
                [
                    'order_number' => 'EST-ORD-2026-8943',
                    'user_id' => $demoUser->id,
                    'customer_name' => 'Simran Sethi',
                    'customer_email' => 'simran.sethi@gmail.com',
                    'customer_phone' => '+91 98112 34567',
                    'shipping_address' => [
                        'address_line1' => 'Block C, Vasant Vihar',
                        'city' => 'New Delhi',
                        'state' => 'Delhi',
                        'pincode' => '110057',
                    ],
                    'subtotal' => 599.00,
                    'discount_amount' => 0.00,
                    'tax_amount' => 18.00,
                    'shipping_fee' => 50.00,
                    'total_amount' => 667.00,
                    'coupon_code' => null,
                    'payment_method' => 'cod',
                    'payment_status' => 'pending',
                    'order_status' => 'processing',
                    'tracking_number' => null,
                ]
            ];

            foreach ($ordersSeed as $ordData) {
                $order = Order::updateOrCreate(['order_number' => $ordData['order_number']], $ordData);
                
                $prod = $sampleProducts->random();
                $firstImg = $prod->images->first();
                OrderItem::firstOrCreate(
                    ['order_id' => $order->id, 'product_id' => $prod->id],
                    [
                        'product_name' => $prod->title,
                        'sku' => $prod->sku,
                        'unit_price' => $prod->price,
                        'quantity' => 1,
                        'total_price' => $prod->price,
                        'image_url' => $firstImg ? $firstImg->image_url : null,
                    ]
                );

                Invoice::updateOrCreate(
                    ['order_id' => $order->id],
                    [
                        'invoice_number' => 'EST-INV-2026-' . substr($order->order_number, -4),
                        'invoice_date' => now()->toDateString(),
                        'due_date' => now()->addDays(7)->toDateString(),
                        'subtotal' => $order->subtotal,
                        'tax_amount' => $order->tax_amount,
                        'discount_amount' => $order->discount_amount,
                        'grand_total' => $order->total_amount,
                        'status' => $order->payment_status === 'paid' ? 'paid' : 'issued',
                    ]
                );
            }
        }
    }
}
