"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Lock, Eye, EyeOff, User } from "lucide-react";
import { loginAdmin, getAdminTokenSync, syncTokenToCookie } from "@/utils/auth";

export default function LoginForm() {
    const router = useRouter();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    // Redirect to dashboard if already logged in
    useEffect(() => {
        const token = getAdminTokenSync();
        if (token) {
            // Sync cookie from localStorage to ensure middleware can access it
            syncTokenToCookie();
            router.replace("/admin/dashboard");
        }
    }, [router]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            const result = await loginAdmin(username, password);

            if (result.success) {
                // Redirect to dashboard
                router.replace("/admin/dashboard");
            } else {
                setError(result.message || "Login failed. Please try again.");
            }
        } catch (err) {
            setError("Server error. Please try again.");
            console.error("Login error:", err);
        }

        setIsLoading(false);
    };

    return (
        <div className="w-full max-w-md bg-white/95 rounded-3xl shadow-lg shadow-pink-50 p-8 border border-pink-50 mx-auto mt-16">
            {/* Header */}
            <div className="text-center mb-8">
                <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-md shadow-pink-100">
                    <Lock className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-2xl font-bold text-slate-900">Admin login</h1>
                <p className="text-slate-500 mt-2 text-sm">
                    Secure access to your skincare menu dashboard.
                </p>
            </div>

            {/* Error */}
            {error && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-lg mb-6 text-center font-medium">
                    {error}
                </div>
            )}

            <form onSubmit={handleLogin} className="space-y-6">
                {/* Username */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Username</label>
                    <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
              <User className="w-5 h-5 text-slate-400" />
            </span>
                        <input
                            type="text"
                            placeholder="Enter your username"
                            className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-pink-400 focus:border-pink-300 transition-all bg-white/90"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>
                </div>

                {/* Password */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Password</label>
                    <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
              <Lock className="w-5 h-5 text-slate-400" />
            </span>
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            className="w-full pl-10 pr-12 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-pink-400 focus:border-pink-300 transition-all bg-white/90"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 transition-colors"
                        >
                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                    </div>
                </div>

                {/* Submit */}
                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-slate-900 hover:bg-pink-600 text-white font-medium py-3 rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-sm"
                >
                    {isLoading ? (
                        <>
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Signing in...</span>
                        </>
                    ) : (
                        <span>Sign In</span>
                    )}
                </button>
            </form>

            <p className="text-xs text-slate-400 text-center mt-6">
                © 2025 PNV Skincare Center. All rights reserved.
            </p>
        </div>
    );
}
