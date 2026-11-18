<?php

namespace App\Policies;

use App\Models\Order;
use App\Models\User;

/**
 * Satu order hanya menyentuh tiga orang: pelanggan, penyedia, dan admin.
 * Status juga ikut menentukan — tombol yang tampak bisa ditekan pada status
 * yang salah adalah bug, bukan kelonggaran.
 */
class OrderPolicy
{
    public function view(User $user, Order $order): bool
    {
        return $user->isAdmin()
            || $order->customer_id === $user->id
            || $order->provider_id === $user->id;
    }

    public function batalkan(User $user, Order $order): bool
    {
        if ($order->customer_id !== $user->id) {
            return false;
        }

        return in_array($order->status, [Order::MENUNGGU_PEMBAYARAN, Order::MENUNGGU_KONFIRMASI], true)
            && ! $order->dibekukan();
    }

    public function konfirmasiPembayaran(User $user, Order $order): bool
    {
        return $order->provider_id === $user->id
            && $order->status === Order::MENUNGGU_KONFIRMASI;
    }

    public function tolakPembayaran(User $user, Order $order): bool
    {
        return $this->konfirmasiPembayaran($user, $order);
    }

    /**
     * Hanya customer pemilik order yang mentransfer. Editor yang mengunggah
     * bukti berarti ia mengonfirmasi pembayarannya sendiri — persis celah yang
     * ingin ditutup oleh pemisahan peran ini.
     */
    public function unggahBukti(User $user, Order $order): bool
    {
        return $order->customer_id === $user->id
            && in_array($order->status, [Order::MENUNGGU_PEMBAYARAN, Order::MENUNGGU_KONFIRMASI], true);
    }

    public function kirimHasil(User $user, Order $order): bool
    {
        // Order yang sedang disengketakan tidak menerima hasil baru. Policy
        // memeriksanya lebih dulu supaya editor melihat penolakan izin, bukan
        // galat transisi yang tidak menjelaskan apa pun.
        return $order->provider_id === $user->id
            && in_array($order->status, [Order::DIKERJAKAN, Order::REVISI], true)
            && ! $order->dibekukan();
    }

    public function setujuiHasil(User $user, Order $order): bool
    {
        // Order yang sedang disengketakan tidak bisa diselesaikan sepihak.
        // Policy memeriksa lebih dulu supaya yang kembali penolakan izin, bukan
        // galat transisi yang membingungkan.
        return $order->customer_id === $user->id
            && $order->status === Order::MENUNGGU_TINJAUAN
            && ! $order->dibekukan();
    }

    public function mintaRevisi(User $user, Order $order): bool
    {
        return $order->customer_id === $user->id
            && $order->status === Order::MENUNGGU_TINJAUAN
            && $order->revision_used < $order->revision_limit
            && ! $order->dibekukan();
    }

    public function bukaSengketa(User $user, Order $order): bool
    {
        // Kedua pihak boleh membuka sengketa. Editor yang hasilnya tidak
        // dibayar, atau yang pelanggannya hilang, tidak punya jalan lain.
        if ($order->customer_id !== $user->id && $order->provider_id !== $user->id) {
            return false;
        }

        // `selesai` masih bisa disengketakan dalam 7 hari. Tanpa batas ini,
        // order bisa dibuka ulang setahun kemudian dan seluruh angka
        // kepercayaan kehilangan arti (spec 10.2 o).
        if ($order->status === Order::SELESAI) {
            if ($order->completed_at === null || $order->completed_at->lt(now()->subDays(7))) {
                return false;
            }
        } elseif (! in_array($order->status, Order::AKTIF, true)) {
            // `dibatalkan` tidak bisa disengketakan — tidak ada yang bisa
            // dipulihkan dari transaksi yang tidak pernah berjalan.
            return false;
        }

        return $order->disputes()->whereIn('status', [\App\Models\Dispute::TERBUKA, \App\Models\Dispute::DIPERIKSA])->doesntExist();
    }

    public function tinjauSengketa(User $user, Order $order): bool
    {
        return $user->isAdmin();
    }

    /**
     * Ulasan hanya setelah selesai, hanya oleh customer pemilik order, dan
     * hanya dalam 7 hari. Tanpa batas waktu, order bisa dinilai setahun
     * kemudian dan seluruh angka kepercayaan kehilangan arti (spec 10.2 o).
     */
    public function beriUlasan(User $user, Order $order): bool
    {
        if ($order->customer_id !== $user->id) {
            return false;
        }

        if ($order->status !== Order::SELESAI || $order->completed_at === null) {
            return false;
        }

        return $order->completed_at->copy()->addDays(7)->isFuture();
    }
}
