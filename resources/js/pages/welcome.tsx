import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, CheckCircle, Clock, Lock, Menu, Settings, Shield, Truck, Users, X, Zap } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;
    const [isIntersecting, setIsIntersecting] = useState(false);
    const [scrollY, setScrollY] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const mainRef = useRef(null);
    const menuRef = useRef<HTMLDivElement>(null);

    // Mock route function
    const route = (name: string) => `/${name}`;

    // Intersection Observer and Scroll Effect
    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                setIsIntersecting(entry.isIntersecting);

                // Adding classes and trigger animations based on intersection
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-fade-in');
                } else {
                    entry.target.classList.remove('animate-fade-in');
                }
            },
            {
                // Trigger when 10% of the main section is visible
                threshold: 0.1,
                // adding some margin to trigger slightly before/after
                rootMargin: '0px 0px -50px 0px',
            },
        );

        // Scroll event listener
        const handleScroll = () => {
            setScrollY(window.scrollY);
        };

        if (mainRef.current) {
            observer.observe(mainRef.current);
        }

        window.addEventListener('scroll', handleScroll);

        // Cleanup observer and scroll listener
        return () => {
            if (mainRef.current) {
                observer.unobserve(mainRef.current);
            }
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    // Click Outside Handler for Mobile Menu
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    return (
        <>
            <Head title="Professional Medical Waste Collection Services | Wego Enviro Solutions">
                <meta
                    name="description"
                    content="EPA & DOT certified medical waste collection services. Safe, compliant disposal for hospitals, clinics, and healthcare facilities. 24/7 emergency pickup available."
                />
                <meta
                    name="keywords"
                    content="medical waste disposal, biohazard waste collection, healthcare waste management, EPA certified, DOT compliant"
                />
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600" rel="stylesheet" />
            </Head>

            <div className="flex min-h-screen flex-col bg-[#FDFDFC] text-[#1b1b18] dark:bg-[#0a0a0a]">
                {/* Header */}
                <header
                    className={`fixed top-0 left-0 z-50 w-full transition-all duration-300 ${
                        scrollY > 100
                            ? 'border-b border-indigo-300/40 bg-indigo-200/70 backdrop-blur-md dark:border-indigo-700/40 dark:bg-indigo-900/70'
                            : isIntersecting
                              ? 'bg-transparent'
                              : 'border-b border-gray-200/50 bg-white/80 backdrop-blur-md dark:border-gray-800/50 dark:bg-gray-900/80'
                    }`}
                >
                    <div className="mx-auto max-w-7xl px-6 py-4 lg:px-8" ref={menuRef}>
                        <nav className="flex items-center justify-between">
                            {/* Logo */}
                            <div className="flex items-center gap-2">
                                <img src="/logo.png" className="h-8 w-8" alt="Logo" />
                                <span className="text-lg font-semibold text-gray-900 dark:text-white">Wego Enviro Solutions</span>
                            </div>

                            {/* Desktop Nav */}
                            <div className="hidden items-center gap-4 lg:flex">
                                {auth.user ? (
                                    <Link
                                        href={route('dashboard')}
                                        className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-green-600 px-4 py-2 text-sm font-medium text-white transition-all hover:from-blue-700 hover:to-green-700"
                                    >
                                        Dashboard
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                ) : (
                                    <>
                                        <Link
                                            href={route('login')}
                                            className="text-sm font-medium text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
                                        >
                                            Log in
                                        </Link>
                                        <Link
                                            href={route('register')}
                                            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-green-600 px-4 py-2 text-sm font-medium text-white transition-all hover:from-blue-700 hover:to-green-700"
                                        >
                                            Register
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                    </>
                                )}
                            </div>

                            {/* Mobile Toggle */}
                            <button
                                onClick={() => setIsOpen(!isOpen)}
                                className="inline-flex items-center justify-center p-2 text-gray-700 focus:outline-none lg:hidden dark:text-gray-300"
                                aria-label="Toggle Menu"
                            >
                                {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                            </button>
                        </nav>

                        {/* Mobile Menu */}
                        {isOpen && (
                            <div className="mt-4 flex flex-col gap-4 lg:hidden">
                                {auth.user ? (
                                    <Link
                                        href={route('dashboard')}
                                        className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-green-600 px-4 py-2 text-sm font-medium text-white transition-all hover:from-blue-700 hover:to-green-700"
                                        onClick={() => setIsOpen(false)}
                                    >
                                        Dashboard
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                ) : (
                                    <>
                                        <Link
                                            href={route('login')}
                                            className="text-sm font-medium text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
                                            onClick={() => setIsOpen(false)}
                                        >
                                            Sign In
                                        </Link>
                                        <Link
                                            href={route('register')}
                                            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-green-600 px-4 py-2 text-sm font-medium text-white transition-all hover:from-blue-700 hover:to-green-700"
                                            onClick={() => setIsOpen(false)}
                                        >
                                            Get Started
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </header>

                {/* Hero Section */}
                <section
                    ref={mainRef}
                    className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-blue-50 via-white to-green-50 pt-20 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900"
                >
                    {/* Background Pattern */}
                    <div className="absolute inset-0 opacity-30">
                        <div className="bg-[url('data:image/svg+xml,%3Csvg width=%2760%27 height=%2760%27 viewBox=%270 0 60 60%27 xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cg fill=%27none%27 fill-rule=%27evenodd%27%3E%3Cg fill=%27%23000000%27 fill-opacity=%270.05%27%3E%3Ccircle cx=%277%27 cy=%277%27 r=%271%27/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] absolute inset-0 bg-repeat"></div>
                    </div>

                    {/* Floating Elements */}
                    <div className="pointer-events-none absolute inset-0 overflow-hidden">
                        <div className="animate-float absolute top-20 left-20 opacity-20">
                            <Shield className="h-12 w-12 text-blue-600" />
                        </div>
                        <div className="animate-float absolute top-40 right-32 opacity-20" style={{ animationDelay: '1s' }}>
                            <Truck className="h-10 w-10 text-green-600" />
                        </div>
                        <div className="animate-float absolute bottom-40 left-32 opacity-20" style={{ animationDelay: '2s' }}>
                            <CheckCircle className="h-8 w-8 text-blue-600" />
                        </div>
                    </div>

                    <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
                        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
                            {/* Content */}
                            <div className="flex flex-col justify-center">
                                <h1 className="my-6 text-4xl font-bold tracking-tight text-gray-900 lg:text-6xl dark:text-white">
                                    Professional{' '}
                                    <span className="bg-gradient-to-r from-blue-600 via-green-600 to-teal-600 bg-clip-text text-transparent">
                                        Medical Waste
                                    </span>{' '}
                                    Management
                                </h1>

                                <p className="mb-8 text-xl leading-relaxed text-gray-600 dark:text-gray-300">
                                    Trusted by 500+ healthcare facilities for safe, compliant medical waste disposal. Protect your patients, staff,
                                    and community with our certified collection services.
                                </p>

                                {/* Key Benefits Grid */}
                                <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="flex items-center gap-3 rounded-lg bg-white/70 p-4 backdrop-blur-sm dark:bg-gray-800/50">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/50">
                                            <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900 dark:text-white">24/7 Service</h3>
                                            <p className="text-sm text-gray-600 dark:text-gray-300">Emergency pickup</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 rounded-lg bg-white/70 p-4 backdrop-blur-sm dark:bg-gray-800/50">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/50">
                                            <Shield className="h-5 w-5 text-green-600 dark:text-green-400" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900 dark:text-white">100% Compliant</h3>
                                            <p className="text-sm text-gray-600 dark:text-gray-300">All regulations met</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 rounded-lg bg-white/70 p-4 backdrop-blur-sm dark:bg-gray-800/50">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/50">
                                            <Users className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900 dark:text-white">Expert Team</h3>
                                            <p className="text-sm text-gray-600 dark:text-gray-300">Certified professionals</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 rounded-lg bg-white/70 p-4 backdrop-blur-sm dark:bg-gray-800/50">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900/50">
                                            <Truck className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900 dark:text-white">Reliable Pickup</h3>
                                            <p className="text-sm text-gray-600 dark:text-gray-300">Scheduled routes</p>
                                        </div>
                                    </div>
                                </div>

                                {/* CTA Buttons */}
                                <div className="flex flex-col gap-4 sm:flex-row">
                                    {!auth.user && (
                                        <>
                                            <Link
                                                href={route('register')}
                                                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-green-600 px-8 py-4 font-semibold text-white shadow-lg transition-all duration-200 hover:scale-105 hover:from-blue-700 hover:to-green-700 hover:shadow-xl"
                                            >
                                                Get Free Quote
                                                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                                            </Link>
                                            {/*<Link
                                            href="tel:1-800-MEDICAL"
                                            className="group inline-flex items-center justify-center gap-2 rounded-xl border-2 border-gray-200 bg-white/50 px-8 py-4 font-semibold text-gray-700 backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:border-gray-300 hover:bg-white/70 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-300 dark:hover:border-gray-600 dark:hover:bg-gray-800/70"
                                        >
                                            <Phone className="h-5 w-5" />
                                            (800) MEDICAL
                                        </Link>*/}
                                        </>
                                    )}
                                </div>

                                {/* Trust Indicators */}
                                <div className="my-12 border-t border-gray-200 pt-8 dark:border-gray-700">
                                    <p className="mb-4 text-sm font-medium text-gray-500 dark:text-gray-400">
                                        Trusted by healthcare facilities nationwide
                                    </p>
                                    <div className="flex flex-wrap gap-6 text-sm text-gray-600 dark:text-gray-400">
                                        {['Hospitals', 'Clinics', 'Dental Offices', 'Veterinary', 'Research Labs'].map((facility) => (
                                            <div key={facility} className="flex items-center gap-2">
                                                <CheckCircle className="h-4 w-4 text-green-500" />
                                                <span>{facility}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Visual */}
                            <div className="flex items-center justify-center">
                                <div className="relative">
                                    <div className="relative h-80 w-80 lg:h-96 lg:w-96">
                                        {/* Background glow */}
                                        <div className="absolute inset-0 scale-110 animate-pulse rounded-full bg-gradient-to-br from-yellow-400/20 via-orange-400/20 to-red-500/20 blur-3xl"></div>

                                        {/* Main container */}
                                        <div className="relative h-full w-full">
                                            <div
                                                className="absolute inset-8 overflow-hidden rounded-2xl shadow-2xl"
                                                style={{
                                                    backgroundImage: 'url(/biohazard.png)',
                                                    backgroundSize: 'cover',
                                                    backgroundPosition: 'center',
                                                    backgroundRepeat: 'no-repeat',
                                                }}
                                            >
                                                {/* Warning labels */}
                                                <div className="absolute top-4 right-4 rounded bg-red-600 px-2 py-1 text-xs font-bold text-white">
                                                    BIOHAZARD
                                                </div>
                                                <div className="absolute bottom-4 left-4 rounded bg-black px-2 py-1 text-xs font-bold text-white">
                                                    DOT APPROVED
                                                </div>
                                            </div>

                                            {/* Floating icons */}
                                            <div className="absolute -top-4 -right-4 animate-bounce rounded-full bg-green-100 p-3 shadow-lg">
                                                <Shield className="h-6 w-6 text-green-600" />
                                            </div>
                                            <div
                                                className="absolute -bottom-4 -left-4 animate-bounce rounded-full bg-blue-100 p-3 shadow-lg"
                                                style={{ animationDelay: '0.5s' }}
                                            >
                                                <Truck className="h-6 w-6 text-blue-600" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section className="relative overflow-hidden bg-gradient-to-br from-gray-50 via-white to-blue-50 py-24 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900">
                    {/* Background elements */}
                    <div className="absolute inset-0 overflow-hidden">
                        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-blue-100/50 blur-3xl dark:bg-blue-900/20"></div>
                        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-purple-100/50 blur-3xl dark:bg-purple-900/20"></div>
                    </div>

                    <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
                        <div className="text-center">
                            <div className="mb-4 inline-flex items-center rounded-full bg-blue-100 px-4 py-2 text-sm font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                                ✨ Why Choose Wego Enviro Solutions
                            </div>
                            <h2 className="mb-6 text-4xl font-bold tracking-tight text-gray-900 lg:text-5xl dark:text-white">
                                Industry-Leading{' '}
                                <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Features</span>
                            </h2>
                            <p className="mx-auto max-w-3xl text-xl text-gray-600 dark:text-gray-300">
                                Experience the perfect blend of safety, compliance, and reliability with our comprehensive medical waste management
                                solutions.
                            </p>
                        </div>

                        <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                            {/* Fast Response */}
                            <div className="group relative rounded-2xl border border-white/50 bg-white/80 p-8 shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:shadow-xl dark:border-gray-800/50 dark:bg-gray-900/50">
                                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-50/50 to-indigo-50/50 opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:from-blue-900/10 dark:to-indigo-900/10"></div>
                                <div className="relative">
                                    <div className="mb-6 h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 p-4 shadow-lg">
                                        <Zap className="h-8 w-8 text-white" />
                                    </div>
                                    <h3 className="mb-3 text-xl font-bold text-gray-900 dark:text-white">Rapid Response</h3>
                                    <p className="mb-4 leading-relaxed text-gray-600 dark:text-gray-300">
                                        Emergency pickup within 24 hours. Our fleet is strategically positioned for fastest response times in your
                                        area.
                                    </p>
                                    <div className="flex items-center text-sm font-medium text-blue-600 dark:text-blue-400">
                                        Learn more
                                        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                                    </div>
                                </div>
                            </div>

                            {/* Secure & Compliant */}
                            <div className="group relative rounded-2xl border border-white/50 bg-white/80 p-8 shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:shadow-xl dark:border-gray-800/50 dark:bg-gray-900/50">
                                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-green-50/50 to-emerald-50/50 opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:from-green-900/10 dark:to-emerald-900/10"></div>
                                <div className="relative">
                                    <div className="mb-6 h-16 w-16 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 p-4 shadow-lg">
                                        <Lock className="h-8 w-8 text-white" />
                                    </div>
                                    <h3 className="mb-3 text-xl font-bold text-gray-900 dark:text-white">Secure & Compliant</h3>
                                    <p className="mb-4 leading-relaxed text-gray-600 dark:text-gray-300">
                                        Full chain of custody tracking, EPA/DOT compliance, and secure destruction with certificates of destruction
                                        provided.
                                    </p>
                                    <div className="flex items-center text-sm font-medium text-green-600 dark:text-green-400">
                                        Learn more
                                        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                                    </div>
                                </div>
                            </div>

                            {/* Easy Management */}
                            <div className="group relative rounded-2xl border border-white/50 bg-white/80 p-8 shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:shadow-xl md:col-span-2 lg:col-span-1 dark:border-gray-800/50 dark:bg-gray-900/50">
                                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-50/50 to-pink-50/50 opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:from-purple-900/10 dark:to-pink-900/10"></div>
                                <div className="relative">
                                    <div className="mb-6 h-16 w-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 p-4 shadow-lg">
                                        <Settings className="h-8 w-8 text-white" />
                                    </div>
                                    <h3 className="mb-3 text-xl font-bold text-gray-900 dark:text-white">Easy Management</h3>
                                    <p className="mb-4 leading-relaxed text-gray-600 dark:text-gray-300">
                                        Online portal for scheduling, tracking, and reporting. Automated compliance documentation and pickup
                                        reminders.
                                    </p>
                                    <div className="flex items-center text-sm font-medium text-purple-600 dark:text-purple-400">
                                        Learn more
                                        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* CTA Section */}
                        <div className="mt-16 px-4 text-center">
                            <div className="mx-auto flex max-w-xl flex-col items-center gap-6 rounded-2xl border border-white/50 bg-white/70 p-6 shadow-lg backdrop-blur-sm sm:flex-row sm:justify-between sm:gap-8 sm:p-8 dark:border-gray-800/50 dark:bg-gray-900/50">
                                <div className="text-center sm:text-left">
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Ready to ensure compliance?</h3>
                                    <p className="text-gray-600 dark:text-gray-300">Join 500+ satisfied healthcare facilities</p>
                                </div>
                                <Link
                                    href={route('register')}
                                    className="rounded-xl bg-gradient-to-r from-blue-600 to-green-600 px-6 py-3 font-semibold whitespace-nowrap text-white shadow-lg transition-all duration-200 hover:from-blue-700 hover:to-green-700 hover:shadow-xl"
                                >
                                    Start Free Consultation
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Footer */}
                <footer className="border-t border-gray-200 bg-gray-50 py-16 dark:border-gray-800 dark:bg-gray-900">
                    <div className="mx-auto max-w-7xl px-6 lg:px-8">
                        <div className="grid gap-12 lg:grid-cols-4">
                            <div className="lg:col-span-2">
                                <div className="mb-4 flex items-center gap-2">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg">
                                        <img src="/logo.png" className="size-auto fill-current" />
                                    </div>
                                    <span className="text-xl font-bold text-gray-900 dark:text-white">Wego Enviro Solutions</span>
                                </div>
                                <p className="mb-6 max-w-md text-gray-600 dark:text-gray-300">
                                    Professional medical waste management services ensuring safety, compliance, and peace of mind for healthcare
                                    providers nationwide.
                                </p>
                                <div className="mt-4 flex gap-4">
                                    <a href="#" className="text-[#1b1b18]/60 hover:text-[#1b1b18] dark:text-[#EDEDEC]/60 dark:hover:text-[#EDEDEC]">
                                        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" />
                                        </svg>
                                    </a>
                                    {/*<a href="#" className="text-[#1b1b18]/60 hover:text-[#1b1b18] dark:text-[#EDEDEC]/60 dark:hover:text-[#EDEDEC]">
                                        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z" />
                                        </svg>
                                    </a>*/}
                                    <a href="#" className="text-[#1b1b18]/60 hover:text-[#1b1b18] dark:text-[#EDEDEC]/60 dark:hover:text-[#EDEDEC]">
                                        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                                        </svg>
                                    </a>
                                </div>
                            </div>

                            <div>
                                <h4 className="mb-4 text-sm font-semibold tracking-wider text-gray-900 uppercase dark:text-white">Services</h4>
                                <ul className="space-y-3 text-sm">
                                    {[
                                        'Medical Waste Pickup',
                                        'Sharps Disposal',
                                        'Pharmaceutical Waste',
                                        'Pathological Waste',
                                        'Chemotherapy Waste',
                                    ].map((service) => (
                                        <li key={service}>
                                            <a href="#" className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">
                                                {service}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div>
                                <h4 className="mb-4 text-sm font-semibold tracking-wider text-gray-900 uppercase dark:text-white">Company</h4>
                                <ul className="space-y-3 text-sm">
                                    {['About Us', 'Compliance', 'Certifications', 'Contact', 'Emergency Service'].map((item) => (
                                        <li key={item}>
                                            <a href="#" className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">
                                                {item}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        <div className="mt-12 border-t border-gray-200 pt-8 dark:border-gray-800">
                            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    © {new Date().getFullYear()} Wego Enviro Solutions. All rights reserved.
                                </p>
                                <div className="flex gap-6 text-sm">
                                    <a href="#" className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">
                                        Privacy Policy
                                    </a>
                                    <a href="#" className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white">
                                        Terms of Service
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
