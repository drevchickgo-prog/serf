<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Room extends Model
{
    protected $table = 'rooms';
    public $timestamps = false;
    protected $fillable = ['number', 'capacity'];

    public function lessons(): HasMany
    {
        return $this->hasMany(Lesson::class, 'room_id');
    }
}
