<?php

namespace App\Helpers;

use Carbon\Carbon;

class DateHelper
{
    public static function toNepali(?string $date): ?string
    {
        // Placeholder — add a Nepali date converter package
        return $date ? Carbon::parse($date)->format('Y-m-d') : null;
    }

    public static function daysBetween(string $from, string $to): int
    {
        return Carbon::parse($from)->diffInDays(Carbon::parse($to)) + 1;
    }
}