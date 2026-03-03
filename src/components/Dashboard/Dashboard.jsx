"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PlusCircle, Folder, LayoutDashboard, Menu, ArrowRight, TrendingUp, LogOut } from "lucide-react";
import { motion } from "framer-motion";
import Sidebar from "../Sidebar/Sidebar";
import { getAdminTokenSync, clearAdminToken } from "@/utils/auth";
import { getServices, getCategories } from "@/utils/apiClient";

export default function Dashboard() {
    const router = useRouter();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [servicesCount, setServicesCount] = useState(0);
    const [categoriesCount, setCategoriesCount] = useState(0);
    const [loading, setLoading] = useState(true);

    // Check login and fetch data
    useEffect(() => {
        const token = getAdminTokenSync();
        if (!token || token.trim() === "") {
            router.replace("/admin/login");
            return;
        }

        const fetchCounts = async () => {
            try {
                const [servicesData, categoriesData] = await Promise.all([
                    getServices(),
                    getCategories()
                ]);

                // Debug API responses
                console.log("Services response:", servicesData);
                console.log("Categories response:", categoriesData);
                
                setServicesCount(servicesData.length);
                setCategoriesCount(categoriesData.length);
            } catch (err) {
                console.error("Failed to fetch counts:", err);
                const token = getAdminTokenSync();
                if (!token) {
                    clearAdminToken();
                    router.replace("/admin/login");
                }
            } finally {
                setLoading(false);
            }
        };

        fetchCounts();
    }, [router]);

    const handleLogout = () => {
        clearAdminToken();
        router.replace("/admin/login");
    };

    const actions = [
        {
            title: "Add Services",
            description: "Create new services for your skincare center.",
            icon: <PlusCircle className="w-6 h-6" />,
            href: "/admin/add-services",
        },
        {
            title: "Manage Categories",
            description: "Add, edit, or remove service categories.",
            icon: <Folder className="w-6 h-6" />,
            href: "/admin/list-category",
        },
    ];

    if (loading)
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-pink-50/60 via-white to-slate-50">
                <div className="flex flex-col items-center gap-3">
                    <span className="h-9 w-9 rounded-full border-2 border-pink-200 border-t-pink-500 animate-spin" />
                    <p className="text-sm font-medium text-slate-600 tracking-wide">
                        Loading your skincare dashboard…
                    </p>
                </div>
            </div>
        );

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-pink-50/60 via-white to-slate-50">
            {/* Mobile Hamburger */}
            <div className="fixed top-4 left-4 z-30 md:hidden">
                <button
                    onClick={() => setSidebarOpen(true)}
                    className="p-2 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow"
                >
                    <Menu className="w-6 h-6 text-gray-700" />
                </button>
            </div>

            {/* Sidebar */}
            <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

            {/* Overlay for mobile */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-10 md:hidden bg-black/20 backdrop-blur-sm"
                    onClick={() => setSidebarOpen(false)}
                ></div>
            )}

            {/* Main Content */}
            <main className="flex-1 md:ml-64 transition-all duration-300">
                {/* Header */}
                <div className="bg-white/80 border-b border-pink-50/80 backdrop-blur-sm">
                    <div className="px-6 md:px-10 py-6 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                        <div>
                            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-pink-500">
                                Skincare Menu · Admin
                            </p>
                            <h1 className="mt-1 text-3xl font-semibold text-slate-900 tracking-tight">
                                Dashboard overview
                            </h1>
                            <p className="text-slate-500 text-sm mt-2 max-w-xl">
                                Manage the treatments and categories that power your online skincare menu.
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <Link
                                href="/"
                                className="inline-flex items-center justify-center px-5 py-2.5 rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors font-medium text-xs sm:text-sm"
                            >
                                View client menu
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="hover:cursor-pointer inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-slate-900 text-white hover:bg-pink-600 transition-colors font-medium text-xs sm:text-sm shadow-sm"
                            >
                                <LogOut className="w-4 h-4 mr-2" /> Logout
                            </button>
                        </div>
                    </div>
                </div>

                <div className="p-6 md:p-10">
                    {/* Quick Stats */}
                    <motion.div className="grid sm:grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                        <motion.div className="bg-white/95 rounded-2xl shadow-sm shadow-pink-50 border border-pink-50 p-6 hover:shadow-xl hover:shadow-pink-100/70 transition-shadow">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-12 h-12 bg-pink-50 rounded-xl flex items-center justify-center border border-pink-100">
                                    <LayoutDashboard className="w-6 h-6 text-pink-600" />
                                </div>
                                <div className="flex items-center gap-1 text-[11px] text-emerald-600">
                                    <TrendingUp className="w-3 h-3" />
                                    <span>Live on menu</span>
                                </div>
                            </div>
                            <p className="text-4xl font-semibold text-slate-900 mb-1">{servicesCount}</p>
                            <p className="text-slate-500 text-sm font-medium">Total skincare treatments</p>
                        </motion.div>

                        <motion.div className="bg-white/95 rounded-2xl shadow-sm shadow-pink-50 border border-pink-50 p-6 hover:shadow-xl hover:shadow-pink-100/70 transition-shadow">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-12 h-12 bg-pink-50 rounded-xl flex items-center justify-center border border-pink-100">
                                    <Folder className="w-6 h-6 text-pink-600" />
                                </div>
                                <div className="flex items-center gap-1 text-[11px] text-emerald-600">
                                    <TrendingUp className="w-3 h-3" />
                                    <span>Organized</span>
                                </div>
                            </div>
                            <p className="text-4xl font-semibold text-slate-900 mb-1">{categoriesCount}</p>
                            <p className="text-slate-500 text-sm font-medium">Treatment categories</p>
                        </motion.div>
                    </motion.div>

                    {/* Quick Actions */}
                    <div className="mb-6">
                        <h2 className="text-xl font-semibold text-slate-900 mb-1">Quick actions</h2>
                        <p className="text-slate-500 text-sm">
                            Create and organize treatments and categories for your clinic.
                        </p>
                    </div>

                    <motion.div className="grid sm:grid-cols-1 md:grid-cols-2 gap-6">
                        {actions.map((action, idx) => (
                            <motion.div key={idx} whileHover={{ y: -4 }} className="group bg-white/95 rounded-2xl shadow-sm shadow-pink-50 border border-pink-50 hover:shadow-xl hover:shadow-pink-100/70 hover:border-pink-100 transition-all duration-300">
                                <Link href={action.href}>
                                    <div className="p-7 sm:p-8">
                                        <div className="w-14 h-14 bg-pink-50 rounded-xl flex items-center justify-center mb-6 group-hover:bg-slate-900 transition-colors duration-300 border border-pink-100">
                                            {React.cloneElement(action.icon, { className: "w-7 h-7 text-pink-600 group-hover:text-white transition-colors duration-300" })}
                                        </div>
                                        <h3 className="text-lg font-semibold text-slate-900 mb-1">{action.title}</h3>
                                        <p className="text-slate-500 text-sm leading-relaxed mb-5">
                                            {action.description}
                                        </p>
                                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 group-hover:text-slate-900">
                                            <span>Open section</span>
                                            <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform duration-300" />
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </main>
        </div>
    );
}
