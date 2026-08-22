<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Review;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function store(Request $request, $productId)
    {
        $product = Product::findOrFail($productId);
        $validated = $request->validate([
            'user_name' => 'required|string',
            'rating' => 'required|integer|min:1|max:5',
            'title' => 'nullable|string',
            'comment' => 'required|string',
        ]);

        $review = Review::create([
            'product_id' => $product->id,
            'user_id' => $request->user()->id ?? null,
            'user_name' => $validated['user_name'],
            'rating' => $validated['rating'],
            'title' => $validated['title'] ?? null,
            'comment' => $validated['comment'],
            'is_verified_purchase' => true,
            'status' => 'approved',
        ]);

        // Update product average rating
        $avgRating = $product->reviews()->avg('rating') ?: 5.0;
        $count = $product->reviews()->count();
        $product->update([
            'rating' => round($avgRating, 2),
            'reviews_count' => $count,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Thank you for your review! It has been posted.',
            'review' => $review,
        ], 201);
    }
}
