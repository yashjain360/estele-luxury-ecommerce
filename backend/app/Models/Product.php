<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $fillable = [
        'title',
        'slug',
        'sku',
        'category_id',
        'category_name',
        'price',
        'compare_at_price',
        'discount_percent',
        'stock_quantity',
        'low_stock_threshold',
        'rating',
        'reviews_count',
        'material',
        'plating',
        'occasion',
        'stone_type',
        'care_instructions',
        'tags',
        'is_featured',
        'is_bestseller',
        'is_new_arrival',
        'is_active',
        'description',
        'body_html',
    ];

    protected $casts = [
        'tags' => 'array',
        'price' => 'float',
        'compare_at_price' => 'float',
        'rating' => 'float',
        'is_featured' => 'boolean',
        'is_bestseller' => 'boolean',
        'is_new_arrival' => 'boolean',
        'is_active' => 'boolean',
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function images()
    {
        return $this->hasMany(ProductImage::class)->orderBy('position');
    }

    public function reviews()
    {
        return $this->hasMany(Review::class)->where('status', 'approved')->latest();
    }

    public function inventoryLogs()
    {
        return $this->hasMany(InventoryLog::class)->latest();
    }
}
