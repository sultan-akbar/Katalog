<?php

namespace App\Http\Controllers;

use App\Models\Pembayaran;
use App\Services\PembayaranService;
use App\Services\TripayService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class TripayCallbackController extends Controller
{
    public function __invoke(Request $request, TripayService $tripay, PembayaranService $svc)
    {
        $json = $request->getContent();

        if (! $tripay->signatureValid($json, $request->header('X-Callback-Signature'))) {
            return response()->json(['success' => false, 'message' => 'Invalid signature'], 403);
        }
        if ($request->header('X-Callback-Event') !== 'payment_status') {
            return response()->json(['success' => false, 'message' => 'Unrecognized callback event'], 400);
        }

        $data = json_decode($json, true);
        if (! is_array($data)) {
            return response()->json(['success' => false, 'message' => 'Invalid data'], 400);
        }
        if ((int) ($data['is_closed_payment'] ?? 0) !== 1) {
            return response()->json(['success' => true]); // bukan transaksi toko ini
        }

        $bayar = Pembayaran::where('referensi_tripay', (string) ($data['reference'] ?? ''))
            ->where('merchant_ref', (string) ($data['merchant_ref'] ?? ''))->first();
        if (! $bayar) {
            return response()->json(['success' => false, 'message' => 'Transaction not found'], 404);
        }

        Log::info('tripay.callback', ['ref' => $data['reference'] ?? null, 'status' => $data['status'] ?? null]);

        $svc->terapkan(
            $bayar,
            strtoupper((string) ($data['status'] ?? '')),
            isset($data['paid_at']) && is_numeric($data['paid_at']) ? (int) $data['paid_at'] : null,
            $data,
        );

        return response()->json(['success' => true]);
    }
}
