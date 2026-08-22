<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Collection extends Model
{
    protected $fillable = [
        'title',
        'slug',
        'description',
        'banner_image',
        'badge',
        'is_featured',
    ];
}
