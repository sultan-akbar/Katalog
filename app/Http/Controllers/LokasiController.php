<?php

namespace App\Http\Controllers;

use App\Services\RajaOngkirService;
use Illuminate\Http\Request;
use RuntimeException;

class LokasiController extends Controller
{
    public function cari(Request $request, RajaOngkirService $ro)
    {
        $q = trim((string) $request->query('q', ''));
        if (mb_strlen($q) < 3 || mb_strlen($q) > 60) {
            return response()->json(['data' => []]);
        }

        try {
            return response()->json(['data' => $ro->cari($q)]);
        } catch (RuntimeException $e) {
            return response()->json(['data' => [], 'galat' => $e->getMessage()], 503);
        }
    }
}
