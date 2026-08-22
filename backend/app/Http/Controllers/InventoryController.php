<?php

namespace App\Http\Controllers;

use App\Models\InventoryLog;
use App\Models\Product;
use Illuminate\Http\Request;

class InventoryController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::select('id', 'title', 'sku', 'price', 'stock_quantity', 'low_stock_threshold', 'category_name', 'is_active')
            ->with(['images' => function($q) { $q->take(1); }]);

        if ($request->boolean('low_stock')) {
            $query->whereRaw('stock_quantity <= low_stock_threshold');
        }

        if ($request->has('q') && $request->q) {
            $term = $request->q;
            $query->where(function ($q) use ($term) {
                $q->where('title', 'like', "%{$term}%")
                  ->orWhere('sku', 'like', "%{$term}%");
            });
        }

        $products = $query->paginate(25);

        $totalInventoryItems = Product::sum('stock_quantity');
        $lowStockCount = Product::whereRaw('stock_quantity <= low_stock_threshold')->count();
        $totalValuation = Product::selectRaw('SUM(stock_quantity * price) as valuation')->value('valuation') ?? 0;

        return response()->json([
            'success' => true,
            'data' => $products->items(),
            'total' => $products->total(),
            'metrics' => [
                'total_units' => $totalInventoryItems,
                'low_stock_count' => $lowStockCount,
                'total_valuation' => round($totalValuation, 2),
            ]
        ]);
    }

    public function adjustStock(Request $request, $id)
    {
        $product = Product::findOrFail($id);
        $validated = $request->validate([
            'change_type' => 'required|in:restock,adjustment,damage,return',
            'quantity' => 'required|integer',
            'reason' => 'nullable|string',
        ]);

        $qtyChange = intval($validated['quantity']);
        $oldStock = $product->stock_quantity;
        $newStock = max(0, $oldStock + $qtyChange);

        $product->update(['stock_quantity' => $newStock]);

        $log = InventoryLog::create([
            'product_id' => $product->id,
            'change_type' => $validated['change_type'],
            'quantity_change' => $qtyChange,
            'previous_stock' => $oldStock,
            'new_stock' => $newStock,
            'reason' => $validated['reason'] ?? 'Admin manual adjustment',
            'created_by' => 'admin',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Stock adjusted successfully',
            'product' => $product,
            'log' => $log,
        ]);
    }

    public function logs(Request $request)
    {
        $logs = InventoryLog::with('product')->latest()->paginate(30);
        return response()->json(['success' => true, 'data' => $logs->items(), 'total' => $logs->total()]);
    }
}
