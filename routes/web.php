<?php

use App\Http\Controllers\OrganizationController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\ContactNoteController;
use App\Services\CurrentOrganizationService;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/

// Health check endpoint as required by the assessment
Route::get('/healthz', function () {
    return response()->json(['ok' => true]);
});

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

// Routes requiring authentication and organization context
Route::middleware(['auth', 'verified', 'set.current.organization'])->group(function () {
    // Dashboard
    Route::get('/dashboard', function (CurrentOrganizationService $currentOrganizationService) {
        if ($currentOrganizationService->has()) {
            return redirect()->route('contacts.index');
        }
        return redirect()->route('organizations.index');
    })->name('dashboard');

    // Profile Management
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Organization Management
    Route::resource('organizations', OrganizationController::class);
    Route::post('/organizations/{organization}/switch', [OrganizationController::class, 'switch'])->name('organizations.switch');

    // Contact Management
    Route::resource('contacts', ContactController::class);
    Route::post('/contacts/{contact}/duplicate', [ContactController::class, 'duplicate'])->name('contacts.duplicate');

    // Contact Notes (nested under contacts)
    Route::resource('contacts.notes', ContactNoteController::class)->except(['index', 'show']);

    // Custom Fields (nested under contacts)
    Route::post('/contacts/{contact}/meta', [ContactController::class, 'storeMeta'])->name('contacts.meta.store');
    Route::delete('/contacts/{contact}/meta/{meta}', [ContactController::class, 'destroyMeta'])->name('contacts.meta.destroy');
});

require __DIR__.'/auth.php';

