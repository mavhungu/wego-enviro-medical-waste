<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class AuditLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'record_id',
        'user_type',
        'event',
        'auditable_type',
        'auditable_id',
        'old_values',
        'new_values',
        'ip_address',
        'user_agent',
        'url',
        'http_method',
        'tags',
        'description',
        'action',
        'table_name', 
        'user_email',
       
    ];

    protected $casts = [
        'old_values' => 'array',
        'new_values' => 'array',
        'tags' => 'array',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Relationships
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function auditable(): MorphTo
    {
        return $this->morphTo();
    }

    // Scopes
    public function scopeByUser($query, $userId)
    {
        return $query->where('user_id', $userId);
    }

    public function scopeByEvent($query, $event)
    {
        return $query->where('event', $event);
    }

    public function scopeByModel($query, $modelType)
    {
        return $query->where('auditable_type', $modelType);
    }

    public function scopeByModelAndId($query, $modelType, $modelId)
    {
        return $query->where('auditable_type', $modelType)
                    ->where('auditable_id', $modelId);
    }

    public function scopeRecent($query, $days = 7)
    {
        return $query->where('created_at', '>=', now()->subDays($days));
    }

    public function scopeByIpAddress($query, $ip)
    {
        return $query->where('ip_address', $ip);
    }

    // Accessors
    public function getEventBadgeAttribute(): string
    {
        $badges = [
            'created' => 'bg-green-100 text-green-800',
            'updated' => 'bg-blue-100 text-blue-800',
            'deleted' => 'bg-red-100 text-red-800',
            'viewed' => 'bg-gray-100 text-gray-800',
            'login' => 'bg-purple-100 text-purple-800',
            'logout' => 'bg-orange-100 text-orange-800',
        ];

        return $badges[$this->event] ?? 'bg-gray-100 text-gray-800';
    }

    public function getModelNameAttribute(): string
    {
        if ($this->auditable_type) {
            return class_basename($this->auditable_type);
        }
        
        return 'Unknown';
    }

    public function getUserNameAttribute(): string
    {
        return $this->user ? $this->user->name : 'System';
    }

    // Helper methods
    public function getChangedFields(): array
    {
        if (!$this->old_values || !$this->new_values) {
            return [];
        }

        $changed = [];
        foreach ($this->new_values as $field => $newValue) {
            $oldValue = $this->old_values[$field] ?? null;
            if ($oldValue != $newValue) {
                $changed[$field] = [
                    'old' => $oldValue,
                    'new' => $newValue,
                ];
            }
        }

        return $changed;
    }

    public function getFormattedChangesAttribute(): string
    {
        $changes = $this->getChangedFields();
        
        if (empty($changes)) {
            return 'No changes recorded';
        }

        $formatted = [];
        foreach ($changes as $field => $values) {
            $formatted[] = ucfirst(str_replace('_', ' ', $field)) . 
                          ': "' . ($values['old'] ?? 'null') . '" → "' . 
                          ($values['new'] ?? 'null') . '"';
        }

        return implode(', ', $formatted);
    }

    // Static helper methods
    public static function logActivity(
        string $event,
        Model $model,
        ?array $oldValues = null,
        ?array $newValues = null,
        ?string $description = null,
        ?array $tags = null
    ): self {
        return static::create([
            'user_id' => auth()->id(),
            'event' => $event,
            'auditable_type' => get_class($model),
            'auditable_id' => $model->id,
            'old_values' => $oldValues,
            'new_values' => $newValues,
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent(),
            'url' => request()->fullUrl(),
            'http_method' => request()->method(),
            'tags' => $tags,
            'description' => $description,
        ]);
    }

    public static function logUserAction(
        string $event,
        ?string $description = null,
        ?array $data = null
    ): self {
        return static::create([
            'user_id' => auth()->id(),
            'event' => $event,
            'auditable_type' => User::class,
            'auditable_id' => auth()->id(),
            'new_values' => $data,
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent(),
            'url' => request()->fullUrl(),
            'http_method' => request()->method(),
            'description' => $description,
        ]);
    }
}
