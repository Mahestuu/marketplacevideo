<?php

namespace App\Http\Controllers;

use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

abstract class Controller
{
    // Laravel 12 mengosongkan kelas dasar ini; otorisasi dipasang sendiri
    // supaya $this->authorize() tersedia di semua controller.
    use AuthorizesRequests;
}
