"use client";

import Link from "next/link";
import { PlusCircle, Folder, LayoutDashboard, X, List } from "lucide-react";
import React from "react";
import Image from "next/image";

export default function Sidebar({ sidebarOpen, setSidebarOpen }) {
    const sections = [
        {
            title: "Services",
            icon: <Folder className="w-6 h-6" />,
            links: [
                { title: "List Services", href: "/admin/list-services", icon: <List className="w-5 h-5" /> },
                { title: "Add Service", href: "/admin/add-services", icon: <PlusCircle className="w-5 h-5" /> },
            ],
        },
        {
            title: "Category",
            icon: <Folder className="w-6 h-6" />,
            links: [
                { title: "List Categories", href: "/admin/list-category", icon: <List className="w-5 h-5" /> },
                { title: "Add Category", href: "/admin/add-category", icon: <PlusCircle className="w-5 h-5" /> },
            ],
        },
    ];

    return (
        <aside
            className={`fixed top-0 left-0 z-20 w-64 h-screen bg-gradient-to-b from-pink-50/80 via-white to-slate-50 border-r border-pink-100/70 transform transition-transform duration-300 md:translate-x-0 backdrop-blur-sm ${
                sidebarOpen ? "translate-x-0" : "-translate-x-full"
            }`}
        >
            {/* Header */}
            <div className="p-6 border-b border-pink-100/80">
                <div className="flex items-center justify-between">
                    <Link href="/admin/dashboard">
                        <div className="flex items-center gap-3 group">
                            <div className="p-2 rounded-2xl bg-white shadow-sm group-hover:bg-slate-900 transition-colors border border-pink-100">
                                <Image
                                    width="5000"
                                    height="5000"
                                    className="w-10 h-10 text-white"
                                    src="/img/logo.png"
                                    alt="Logo"
                                />
                            </div>
                            <div>
                                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-pink-500">
                                    PNV Skincare
                                </span>
                                <span className="text-sm font-semibold text-slate-900 block">Admin dashboard</span>
                            </div>
                        </div>
                    </Link>
                    <button
                        className="md:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <X className="w-5 h-5 text-gray-600" />
                    </button>
                </div>
            </div>

            {/* Navigation */}
            <nav className="p-4 space-y-2 overflow-y-auto h-[calc(100vh-100px)]">
                {sections.map((section, idx) => (
                    <div key={idx} className="mb-6">
                        <details className="group" open>
                            <summary className="flex items-center gap-3 px-3 py-2.5 cursor-pointer font-semibold text-[11px] text-slate-500 uppercase tracking-[0.18em] hover:text-slate-800 transition-colors list-none">
                                <div className="p-1.5 bg-pink-50 rounded-lg group-hover:bg-pink-100 transition-colors border border-pink-100">
                                    {React.cloneElement(section.icon, { className: "w-4 h-4 text-pink-600" })}
                                </div>
                                <span>{section.title}</span>
                            </summary>
                            <ul className="mt-2 space-y-1 pl-2">
                                {section.links.map((link, linkIdx) => (
                                    <li key={linkIdx}>
                                        <Link
                                            href={link.href}
                                            className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-white hover:shadow-sm transition-all duration-200 group"
                                            onClick={() => setSidebarOpen(false)}
                                        >
                                            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100 group-hover:bg-gray-900 transition-colors">
                                                {React.cloneElement(link.icon, {
                                                    className: "w-4 h-4 text-gray-600 group-hover:text-white transition-colors"
                                                })}
                                            </div>
                                            <span className="font-medium text-sm">{link.title}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </details>
                    </div>
                ))}
            </nav>
        </aside>
    );
}