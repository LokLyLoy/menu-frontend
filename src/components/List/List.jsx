"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { getCategories, getServices } from "@/utils/apiClient";
import AutoFont from "@/components/AutoFont/AutoFont";
import SmartText from "@/components/AutoFont/SmartText";
import { generateSlug } from "@/utils/fontUtils";

export default function List() {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [categories, allServices] = await Promise.all([
                    getCategories(),
                    getServices()
                ]);

                const groupedServices = {};
                allServices.forEach((s) => {
                    const catName = s.category?.name || "Uncategorized";
                    const catSlug =
                        s.category?.slug ||
                        generateSlug(s.category?.name) ||
                        "uncategorized";

                    if (!groupedServices[catName])
                        groupedServices[catName] = {
                            slug: catSlug,
                            items: [],
                        };

                    groupedServices[catName].items.push({
                        name: s.name,
                        full_price: s.full_price,
                        discount_price: s.discount_price,
                        featured: s.featured,
                    });
                });

                // Merge categories with services, including icon
                const formatted = categories.map((cat) => {
                    const slug =
                        cat.slug || generateSlug(cat.name);
                    const matched = groupedServices[cat.name];

                    return {
                        category: cat.name,
                        description: cat.description || "", // <-- Add description from API
                        slug,
                        icon: cat.icon ?? null, // <-- Use icon from API
                        items: matched ? matched.items : [],
                    };
                });

                setServices(formatted);
            } catch (err) {
                console.error("❌ Failed to fetch services:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const container = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
    };

    const cardVariant = {
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
    };

    if (loading)
        return (
            <div className="min-h-[60vh] flex items-center justify-center bg-gradient-to-b from-pink-50/60 via-white to-white">
                <div className="flex flex-col items-center gap-3">
                    <span className="h-8 w-8 rounded-full border-2 border-pink-200 border-t-pink-500 animate-spin" />
                    <p className="text-sm font-medium text-gray-500 tracking-wide">
                        Loading your skincare menu...
                    </p>
                </div>
            </div>
        );

    if (!loading && services.length === 0)
        return (
            <div className="min-h-[60vh] flex items-center justify-center bg-gradient-to-b from-pink-50/60 via-white to-white">
                <div className="text-center space-y-2">
                    <p className="text-sm font-semibold tracking-wide text-gray-700">
                        No skincare categories found
                    </p>
                    <p className="text-xs text-gray-400 max-w-sm mx-auto">
                        Once you add treatments in the dashboard, they will appear here in a
                        beautifully organized skincare menu for your clients.
                    </p>
                </div>
            </div>
        );

    return (
        <section className="bg-gradient-to-b from-pink-50/60 via-white to-white py-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-8">
                    <div>
                        <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-pink-500">
                            Skincare Menu
                        </p>
                        <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-gray-900 tracking-tight">
                            <AutoFont text="Discover skincare by treatment category" />
                        </h1>
                        <p className="mt-2 text-xs sm:text-sm text-gray-500 max-w-xl">
                            Clinic-grade facials, peels and advanced skin treatments, thoughtfully
                            organized so your clients can explore by concern or category.
                        </p>
                    </div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/80 border border-pink-100 px-3 py-1 shadow-sm">
                        <span className="h-1.5 w-1.5 rounded-full bg-pink-500" />
                        <span className="text-[11px] font-medium text-gray-600">
                            {services.length}{" "}
                            {services.length === 1 ? "Category" : "Categories"} available
                        </span>
                    </div>
                </div>

                <motion.div
                    className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                    variants={container}
                    initial="hidden"
                    animate="visible"
                >
                    {services.map((service, index) => {
                        const featuredItems = service.items.filter(
                            (item) => item.featured
                        );

                        const hasFeatured = featuredItems.length > 0;

                        return (
                            <motion.div
                                key={index}
                                id={service.slug}
                                variants={cardVariant}
                                whileHover={{ y: -8 }}
                                className="group relative flex flex-col overflow-hidden rounded-2xl border border-pink-100/70 bg-white/90 shadow-sm shadow-pink-50/60 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-pink-200 hover:shadow-xl hover:shadow-pink-100"
                            >
                                <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-pink-50/80 via-transparent to-transparent pointer-events-none" />

                                {/* Card Header */}
                                <div className="relative p-5 border-b border-gray-100/80">
                                    <div className="flex items-start gap-3">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-pink-50 ring-1 ring-pink-100">
                                            {service.icon ? (
                                                <img
                                                    src={service.icon}
                                                    alt={service.category}
                                                    className="h-7 w-7 object-contain"
                                                    onError={(e) => {
                                                        e.target.style.display = "none";
                                                    }}
                                                />
                                            ) : (
                                                <span className="text-base font-semibold text-pink-500">
                                                    {service.category[0]}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-2">
                                                <h2 className="text-sm font-semibold text-gray-900 truncate">
                                                    <AutoFont text={service.category} />
                                                </h2>
                                                {service.items.length > 0 && (
                                                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-600 border border-emerald-100">
                                                        {service.items.length}{" "}
                                                        {service.items.length === 1
                                                            ? "Treatment"
                                                            : "Treatments"}
                                                    </span>
                                                )}
                                            </div>
                                            {service.description && (
                                                <p className="mt-1 text-[11px] text-gray-500 line-clamp-2">
                                                    <AutoFont text={service.description} />
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Services List */}
                                {service.items.length > 0 ? (
                                    <ul className="flex-1 divide-y divide-gray-100/80 bg-white/50">
                                        {(hasFeatured ? featuredItems : service.items).map(
                                            (item, idx) => (
                                                <li key={idx}>
                                                    <div className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors group-hover:bg-gray-50/60">
                                                        <div className="min-w-0">
                                                            <p className="text-xs font-medium text-gray-900 truncate">
                                                                <AutoFont text={item.name} />
                                                            </p>
                                                            {item.featured && (
                                                                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-pink-50 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-pink-600 border border-pink-100">
                                                                    <span className="h-1.5 w-1.5 rounded-full bg-pink-400" />
                                                                    Signature treatment
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="flex flex-col items-end">
                                                            {item.discount_price ? (
                                                                <>
                                                                    <span className="text-[11px] text-gray-400 line-through">
                                                                        ${item.full_price}
                                                                    </span>
                                                                    <span className="text-sm font-semibold text-gray-900">
                                                                        ${item.discount_price}
                                                                    </span>
                                                                </>
                                                            ) : (
                                                                <span className="text-sm font-semibold text-gray-900">
                                                                    ${item.full_price}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </li>
                                            )
                                        )}
                                    </ul>
                                ) : (
                                    <div className="flex-1 px-5 py-8 text-center text-xs text-gray-400 bg-white/60">
                                        No services available in this category yet.
                                    </div>
                                )}

                                {/* Footer → link to full category page */}
                                <div className="relative border-t border-gray-100/80 bg-gradient-to-r from-pink-50 via-white to-pink-50/70">
                                    <Link
                                        href={`/category/category-details/${service.slug}`}
                                        scroll={true}
                                        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-[11px] font-semibold text-gray-700 transition-colors hover:text-gray-900"
                                    >
                                        <span className="inline-flex items-center gap-1">
                                            <span>View full category details</span>
                                            <span className="text-[10px] font-normal text-gray-400">
                                                • see all treatments
                                            </span>
                                        </span>
                                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gray-900 text-white shadow-sm group-hover:bg-pink-600 group-hover:shadow-pink-200 transition-colors">
                                            <ArrowRight className="h-3 w-3" />
                                        </span>
                                    </Link>
                                </div>
                            </motion.div>
                        );
                    })}
                </motion.div>
            </div>
        </section>
    );
}