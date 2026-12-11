import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import {
    Activity,
    CalendarCheck,
    Clock,
    ShieldCheck,
    Stethoscope,
    Users,
    ArrowRight,
    CheckCircle2,
    HeartPulse,
    Building2,
} from 'lucide-react';

export default function HomePage() {
    // Silently wake up Render backend as soon as visitor lands on Home Page
    useEffect(() => {
        axiosClient.get('/public/departments').catch(() => {});
    }, []);

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
            {/* Top Navbar */}
            <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2.5">
                        <div className="bg-teal-600 text-white p-2 rounded-xl shadow-sm">
                            <Activity className="w-6 h-6" />
                        </div>
                        <span className="text-xl font-extrabold tracking-tight text-slate-900">
              Care<span className="text-teal-600">Pulse</span>
            </span>
                    </Link>

                    <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
                        <a href="#features" className="hover:text-teal-600 transition">
                            Features
                        </a>
                        <a href="#departments" className="hover:text-teal-600 transition">
                            Departments
                        </a>
                        <a href="#how-it-works" className="hover:text-teal-600 transition">
                            How It Works
                        </a>
                    </nav>

                    <div className="flex items-center gap-3">
                        <Link
                            to="/login"
                            className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-teal-600 transition"
                        >
                            Sign In
                        </Link>
                        <Link
                            to="/login"
                            className="px-4 py-2 text-sm font-semibold bg-teal-600 hover:bg-teal-700 text-white rounded-xl shadow-sm transition"
                        >
                            Book Appointment
                        </Link>
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-b from-teal-50/70 via-white to-slate-50 pt-16 pb-20 lg:pt-24 lg:pb-28">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <div>
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-100/80 text-teal-800 text-xs font-semibold mb-6">
                                <HeartPulse className="w-4 h-4 text-teal-600" />
                                Smart Hospital Appointment &amp; Schedule Portal
                            </div>

                            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
                                Seamless Healthcare,{' '}
                                <span className="text-teal-600">Zero Waiting Room</span> Hassle.
                            </h1>

                            <p className="mt-5 text-lg text-slate-600 leading-relaxed max-w-xl">
                                Book verified specialist appointments in seconds, track real-time doctor
                                availability, and manage your medical schedule effortlessly with CarePulse.
                            </p>

                            <div className="mt-8 flex flex-wrap items-center gap-4">
                                <Link
                                    to="/login"
                                    className="inline-flex items-center gap-2 px-6 py-3.5 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-xl shadow-md transition"
                                >
                                    Get Started as Patient
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                                <Link
                                    to="/login"
                                    className="inline-flex items-center gap-2 px-6 py-3.5 bg-white hover:bg-slate-100 text-slate-800 font-semibold rounded-xl border border-slate-300 shadow-sm transition"
                                >
                                    Staff / Portal Login
                                </Link>
                            </div>

                            <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-slate-500">
                                <div className="flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4 text-teal-600" />
                                    Instant Slot Confirmation
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4 text-teal-600" />
                                    Verified Specialists
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4 text-teal-600" />
                                    24/7 Digital Access
                                </div>
                            </div>
                        </div>

                        {/* Right Info Card */}
                        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8">
                            <div className="flex items-center justify-between pb-5 border-b border-slate-100">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-teal-600">
                                        CarePulse Portal Overview
                                    </p>
                                    <h3 className="text-xl font-bold text-slate-900 mt-1">
                                        Unified Hospital Workflow
                                    </h3>
                                </div>
                                <div className="bg-teal-50 text-teal-600 p-3 rounded-2xl">
                                    <Building2 className="w-6 h-6" />
                                </div>
                            </div>

                            <div className="mt-6 space-y-4">
                                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start gap-3.5">
                                    <div className="bg-teal-600 text-white p-2 rounded-lg mt-0.5">
                                        <Users className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-slate-900 text-sm">Patient Portal</h4>
                                        <p className="text-xs text-slate-600 mt-0.5">
                                            Browse departments, pick preferred doctors &amp; time slots, and manage upcoming visits.
                                        </p>
                                    </div>
                                </div>

                                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start gap-3.5">
                                    <div className="bg-teal-600 text-white p-2 rounded-lg mt-0.5">
                                        <Stethoscope className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-slate-900 text-sm">Doctor Dashboard</h4>
                                        <p className="text-xs text-slate-600 mt-0.5">
                                            View daily patient queues, manage consultation schedules, and update appointment statuses.
                                        </p>
                                    </div>
                                </div>

                                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-start gap-3.5">
                                    <div className="bg-teal-600 text-white p-2 rounded-lg mt-0.5">
                                        <ShieldCheck className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-slate-900 text-sm">Admin Command Center</h4>
                                        <p className="text-xs text-slate-600 mt-0.5">
                                            Onboard specialists, configure departments, and monitor hospital-wide bookings.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-16 bg-white border-t border-slate-200/70">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-2xl mx-auto">
                        <h2 className="text-3xl font-extrabold text-slate-900">
                            Built for Modern Clinical Care
                        </h2>
                        <p className="mt-3 text-slate-600">
                            Everything patients, doctors, and hospital administrators need in one secure platform.
                        </p>
                    </div>

                    <div className="mt-12 grid md:grid-cols-3 gap-8">
                        <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/50">
                            <div className="w-11 h-11 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center mb-4">
                                <CalendarCheck className="w-6 h-6" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900">Real-Time Slot Booking</h3>
                            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                                Eliminate double-bookings with live availability checks across all medical departments.
                            </p>
                        </div>

                        <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/50">
                            <div className="w-11 h-11 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center mb-4">
                                <Clock className="w-6 h-6" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900">Smart Schedule Control</h3>
                            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                                Doctors can set custom consultation hours and manage daily patient appointments smoothly.
                            </p>
                        </div>

                        <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/50">
                            <div className="w-11 h-11 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center mb-4">
                                <ShieldCheck className="w-6 h-6" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900">Role-Based Security</h3>
                            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                                Protected JWT authentication with dedicated portals for Patients, Doctors, and Admins.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Departments Section */}
            <section id="departments" className="py-16 bg-slate-50 border-t border-slate-200/70">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-2xl mx-auto">
                        <h2 className="text-3xl font-extrabold text-slate-900">Medical Specialties</h2>
                        <p className="mt-3 text-slate-600">
                            Consult experienced doctors across core clinical departments.
                        </p>
                    </div>

                    <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                        {[
                            'Cardiology',
                            'Neurology',
                            'Orthopedics',
                            'Dermatology',
                            'Pediatrics',
                            'General Medicine',
                        ].map((dept) => (
                            <div
                                key={dept}
                                className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-xs hover:border-teal-500 transition"
                            >
                                <Stethoscope className="w-6 h-6 text-teal-600 mx-auto mb-2" />
                                <p className="text-sm font-semibold text-slate-800">{dept}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section id="how-it-works" className="py-16 bg-white border-t border-slate-200/70">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-3xl font-extrabold text-slate-900">How CarePulse Works</h2>
                    <div className="mt-10 grid md:grid-cols-3 gap-8 text-left">
                        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="inline-block px-3 py-1 rounded-lg bg-teal-600 text-white text-xs font-bold mb-3">
                Step 1
              </span>
                            <h3 className="font-bold text-slate-900">Create Your Account</h3>
                            <p className="text-sm text-slate-600 mt-1">
                                Register as a patient in under 30 seconds to access the appointment portal.
                            </p>
                        </div>
                        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="inline-block px-3 py-1 rounded-lg bg-teal-600 text-white text-xs font-bold mb-3">
                Step 2
              </span>
                            <h3 className="font-bold text-slate-900">Choose Doctor &amp; Slot</h3>
                            <p className="text-sm text-slate-600 mt-1">
                                Filter specialists by department and pick an available date and time slot.
                            </p>
                        </div>
                        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="inline-block px-3 py-1 rounded-lg bg-teal-600 text-white text-xs font-bold mb-3">
                Step 3
              </span>
                            <h3 className="font-bold text-slate-900">Visit &amp; Track Status</h3>
                            <p className="text-sm text-slate-600 mt-1">
                                Track booking confirmation and manage your schedule right from your dashboard.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="mt-auto bg-slate-900 text-slate-400 py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-white font-bold">
                        <Activity className="w-5 h-5 text-teal-400" />
                        <span>CarePulse HMS</span>
                    </div>
                    <p className="text-xs">
                        © {new Date().getFullYear()} CarePulse Smart Hospital Portal. All rights reserved.
                    </p>
                </div>
            </footer>
        </div>
    );
}