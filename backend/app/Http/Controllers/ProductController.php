<?php

namespace App\Http\Controllers;

use App\Models\InventoryLog;
use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with(['images', 'category'])->where('is_active', true);

        // Category Filter
        if ($request->has('category') && $request->category && $request->category !== 'all') {
            $query->where('category_name', 'like', '%' . $request->category . '%');
        }

        // Search Filter
        if ($request->has('q') && $request->q) {
            $term = $request->q;
            $query->where(function ($q) use ($term) {
                $q->where('title', 'like', "%{$term}%")
                  ->orWhere('sku', 'like', "%{$term}%")
                  ->orWhere('category_name', 'like', "%{$term}%")
                  ->orWhere('material', 'like', "%{$term}%")
                  ->orWhere('plating', 'like', "%{$term}%");
            });
        }

        // Price Min / Max
        if ($request->has('min_price')) {
            $query->where('price', '>=', floatval($request->min_price));
        }
        if ($request->has('max_price')) {
            $query->where('price', '<=', floatval($request->max_price));
        }

        // Special Badges
        if ($request->boolean('featured')) {
            $query->where('is_featured', true);
        }
        if ($request->boolean('bestseller')) {
            $query->where('is_bestseller', true);
        }
        if ($request->boolean('new_arrivals')) {
            $query->where('is_new_arrival', true);
        }

        // Plating & Occasion
        if ($request->has('plating') && $request->plating) {
            $query->where('plating', 'like', '%' . $request->plating . '%');
        }
        if ($request->has('occasion') && $request->occasion) {
            $query->where('occasion', 'like', '%' . $request->occasion . '%');
        }

        // Sorting
        switch ($request->get('sort', 'default')) {
            case 'price_low_high':
                $query->orderBy('price', 'asc');
                break;
            case 'price_high_low':
                $query->orderBy('price', 'desc');
                break;
            case 'newest':
                $query->latest();
                break;
            case 'rating':
                $query->orderBy('rating', 'desc');
                break;
            case 'discount':
                $query->orderBy('discount_percent', 'desc');
                break;
            default:
                $query->latest();
                break;
        }

        $limit = $request->get('limit', 24);
        $products = $query->paginate($limit);

        return response()->json([
            'success' => true,
            'data' => $products->items(),
            'current_page' => $products->currentPage(),
            'last_page' => $products->lastPage(),
            'total' => $products->total(),
        ]);
    }

    public function show($slugOrId)
    {
        $product = Product::with(['images', 'category', 'reviews'])->where('slug', $slugOrId)
            ->orWhere('id', $slugOrId)
            ->firstOrFail();

        $related = Product::with('images')
            ->where('category_name', $product->category_name)
            ->where('id', '!=', $product->id)
            ->take(6)
            ->get();

        return response()->json([
            'success' => true,
            'product' => $product,
            'related' => $related,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'category_name' => 'required|string',
            'price' => 'required|numeric|min:0',
            'compare_at_price' => 'nullable|numeric|min:0',
            'stock_quantity' => 'required|integer|min:0',
            'sku' => 'nullable|string|unique:products,sku',
            'material' => 'nullable|string',
            'plating' => 'nullable|string',
            'occasion' => 'nullable|string',
            'stone_type' => 'nullable|string',
            'description' => 'nullable|string',
            'images' => 'nullable|array',
        ]);

        $slug = Str::slug($validated['title']) . '-' . rand(1000, 9999);
        $sku = $validated['sku'] ?? 'EST-' . strtoupper(Str::random(6));

        $price = floatval($validated['price']);
        $comparePrice = !empty($validated['compare_at_price']) ? floatval($validated['compare_at_price']) : ($price * 1.4);
        $discount = $comparePrice > $price ? intval(round((($comparePrice - $price) / $comparePrice) * 100)) : 0;

        $product = Product::create([
            'title' => $validated['title'],
            'slug' => $slug,
            'sku' => $sku,
            'category_name' => $validated['category_name'],
            'price' => $price,
            'compare_at_price' => $comparePrice,
            'discount_percent' => $discount,
            'stock_quantity' => $validated['stock_quantity'],
            'material' => $validated['material'] ?? 'High-Grade Alloy',
            'plating' => $validated['plating'] ?? '24Kt Gold Plated',
            'occasion' => $validated['occasion'] ?? 'Party / Festive',
            'stone_type' => $validated['stone_type'] ?? 'Cubic Zirconia',
            'description' => $validated['description'] ?? '',
            'is_active' => true,
            'rating' => 5.0,
            'reviews_count' => 0,
        ]);

        if (!empty($validated['images'])) {
            foreach ($validated['images'] as $idx => $url) {
                ProductImage::create([
                    'product_id' => $product->id,
                    'image_url' => $url,
                    'position' => $idx,
                    'alt_text' => $product->title,
                ]);
            }
        }

        InventoryLog::create([
            'product_id' => $product->id,
            'change_type' => 'restock',
            'quantity_change' => $product->stock_quantity,
            'previous_stock' => 0,
            'new_stock' => $product->stock_quantity,
            'reason' => 'Product created by admin',
            'created_by' => 'admin',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Product added successfully',
            'product' => $product->load('images'),
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $product = Product::findOrFail($id);
        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'price' => 'sometimes|numeric|min:0',
            'compare_at_price' => 'nullable|numeric|min:0',
            'stock_quantity' => 'sometimes|integer|min:0',
            'category_name' => 'sometimes|string',
            'material' => 'nullable|string',
            'plating' => 'nullable|string',
            'occasion' => 'nullable|string',
            'is_active' => 'sometimes|boolean',
            'is_featured' => 'sometimes|boolean',
            'is_bestseller' => 'sometimes|boolean',
            'is_new_arrival' => 'sometimes|boolean',
            'description' => 'nullable|string',
        ]);

        $oldStock = $product->stock_quantity;
        $product->update($validated);

        if (isset($validated['stock_quantity']) && $validated['stock_quantity'] != $oldStock) {
            InventoryLog::create([
                'product_id' => $product->id,
                'change_type' => $validated['stock_quantity'] > $oldStock ? 'restock' : 'adjustment',
                'quantity_change' => $validated['stock_quantity'] - $oldStock,
                'previous_stock' => $oldStock,
                'new_stock' => $validated['stock_quantity'],
                'reason' => 'Stock updated via admin panel',
                'created_by' => 'admin',
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Product updated successfully',
            'product' => $product->load('images'),
        ]);
    }

    public function destroy($id)
    {
        $product = Product::findOrFail($id);
        $product->delete();

        return response()->json([
            'success' => true,
            'message' => 'Product deleted successfully',
        ]);
    }
}
