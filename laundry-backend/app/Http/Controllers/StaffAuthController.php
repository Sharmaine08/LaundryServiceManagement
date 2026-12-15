<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class StaffAuthController extends Controller
{
    public function showLogin()
    {
        if (Auth::check() && Auth::user()->role === 'staff') {
            return redirect('/staff/dashboard');
        }

        return view('staff.login');
    }

    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        if (Auth::attempt($credentials)) {
            if (Auth::user()->role !== 'staff') {
                Auth::logout();

                return back()->withErrors([
                    'email' => 'This account is not authorized for staff access.',
                ])->onlyInput('email');
            }

            $request->session()->regenerate();

            return redirect('/staff/dashboard');
        }

        return back()->withErrors([
            'email' => 'Incorrect email or password.',
        ])->onlyInput('email');
    }

    public function dashboard()
    {
        if (!Auth::check() || Auth::user()->role !== 'staff') {
            Auth::logout();

            return redirect('/staff/login')->withErrors([
                'email' => 'Please log in using a staff account.',
            ]);
        }

        return view('staff.dashboard');
    }

    public function logout(Request $request)
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/staff/login');
    }
}
