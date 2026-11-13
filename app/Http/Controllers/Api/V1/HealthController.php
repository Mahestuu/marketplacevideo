<?php

namespace App\Http\Controllers\Api\V1;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Satu-satunya rute yang boleh diakses tanpa autentikasi dan tanpa data.
 * Dipakai pemantau uptime dan pemeriksaan setelah deploy.
 */
class HealthController
{
    public function __invoke(): JsonResponse
    {
        $basisData = 'ok';

        try {
            DB::select('select 1');
        } catch (\Throwable $e) {
            $basisData = 'gagal';
            Log::error('Health check: basis data tidak terjangkau', ['pesan' => $e->getMessage()]);
        }

        return response()->json(
            [
                'status' => $basisData === 'ok' ? 'ok' : 'degraded',
                'version' => config('app.version', '1.0.0'),
                'database' => $basisData,
                'waktu' => now()->toIso8601String(),
            ],
            $basisData === 'ok' ? 200 : 503,
        );
    }
}
