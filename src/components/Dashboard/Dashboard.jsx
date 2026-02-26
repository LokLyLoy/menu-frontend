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

    if (loading) return <p className="p-10 text-center text-gray-500">Loading dashboard...</p>;

    return (
        <div className="flex min-h-screen bg-gray-50">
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
                <div className="bg-white border-b border-gray-200">
                    <div className="px-6 md:px-10 py-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-1">Dashboard</h1>
                            <p className="text-gray-500 text-sm">Manage your skincare services and categories</p>
                        </div>
                        <div className="flex gap-3">
                            <Link
                                href="/"
                                className="inline-flex items-center justify-center px-5 py-2.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors font-medium text-sm"
                            >
                                Go to Menu
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="hover:cursor-pointer inline-flex items-center justify-center px-5 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-500 transition-colors font-medium text-sm"
                            >
                                <LogOut className="w-4 h-4 mr-2" /> Logout
                            </button>
                        </div>
                    </div>
                </div>

                <div className="p-6 md:p-10">
                    {/* Quick Stats */}
                    <motion.div className="grid sm:grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                        <motion.div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                                    <LayoutDashboard className="w-6 h-6 text-gray-700" />
                                </div>
                                <div className="flex items-center gap-1 text-xs text-gray-500">
                                    <TrendingUp className="w-3 h-3" />
                                    <span>Active</span>
                                </div>
                            </div>
                            <p className="text-4xl font-bold text-gray-900 mb-1">{servicesCount}</p>
                            <p className="text-gray-600 text-sm font-medium">Total Services</p>
                        </motion.div>

                        <motion.div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                                    <Folder className="w-6 h-6 text-gray-700" />
                                </div>
                                <div className="flex items-center gap-1 text-xs text-gray-500">
                                    <TrendingUp className="w-3 h-3" />
                                    <span>Active</span>
                                </div>
                            </div>
                            <p className="text-4xl font-bold text-gray-900 mb-1">{categoriesCount}</p>
                            <p className="text-gray-600 text-sm font-medium">Categories</p>
                        </motion.div>
                    </motion.div>

                    {/* Quick Actions */}
                    <div className="mb-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-1">Quick Actions</h2>
                        <p className="text-gray-500 text-sm">Manage your content efficiently</p>
                    </div>

                    <motion.div className="grid sm:grid-cols-1 md:grid-cols-2 gap-6">
                        {actions.map((action, idx) => (
                            <motion.div key={idx} whileHover={{ y: -4 }} className="group bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-lg hover:border-gray-300 transition-all duration-300">
                                <Link href={action.href}>
                                    <div className="p-8">
                                        <div className="w-14 h-14 bg-gray-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-gray-900 transition-colors duration-300">
                                            {React.cloneElement(action.icon, { className: "w-7 h-7 text-gray-700 group-hover:text-white transition-colors duration-300" })}
                                        </div>
                                        <h3 className="text-xl font-bold text-gray-900 mb-2">{action.title}</h3>
                                        <p className="text-gray-600 text-sm leading-relaxed mb-6">{action.description}</p>
                                        <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 group-hover:text-gray-700">
                                            <span>Get Started</span>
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
