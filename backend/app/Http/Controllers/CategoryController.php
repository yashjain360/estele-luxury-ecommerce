<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Collection;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    public function index()
    {
        $categories = Category::withCount('products')->get();
        return response()->json(['success' => true, 'data' => $categories]);
    }

    public function collections()
    {
        $collections = Collection::where('is_featured', true)->get();
        return response()->json(['success' => true, 'data' => $collections]);
    }

    public function banners()
    {
        $bannersPath = base_path('../data/banners.json');
        $banners = [];
        if (file_exists($bannersPath)) {
            $banners = json_decode(file_get_contents($bannersPath), true);
        }
        return response()->json(['success' => true, 'data' => $banners]);
    }

    public function stores()
    {
        $storesPath = base_path('../data/stores.json');
        $stores = [];
        if (file_exists($storesPath)) {
            $stores = json_decode(file_get_contents($storesPath), true);
        }
        return response()->json(['success' => true, 'data' => $stores]);
    }
}
