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
            <p className="p-10 text-center text-gray-500">
                Loading services...
            </p>
        );

    if (!loading && services.length === 0)
        return (
            <p className="p-10 text-center text-gray-500">
                No categories or services found.
            </p>
        );

    return (
        <motion.div
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 p-6 max-w-7xl mx-auto"
            variants={container}
            initial="hidden"
            animate="visible"
        >
            {services.map((service, index) => {
                const featuredItems = service.items.filter(
                    (item) => item.featured
                );

                return (
                    <motion.div
                        key={index}
                        id={service.slug}
                        variants={cardVariant}
                        whileHover={{ y: -8 }}
                        className="group bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300"
                    >
                        {/* Card Header */}
                        <div className="p-6 border-b border-gray-100">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center">
                                    {service.icon ? (
                                        <img
                                            src={service.icon}
                                            alt={service.category}
                                            className="w-8 h-8 object-contain"
                                            onError={(e) => { e.target.style.display = 'none'; }}
                                        />
                                    ) : (
                                        <span className="text-gray-400 font-bold">
                                            {service.category[0]}
                                        </span>
                                    )}
                                </div>
                                <div className="flex flex-col">
                                    <h2 className="text-xl font-bold text-gray-900">
                                        <AutoFont text={service.category} />
                                    </h2>
                                    {service.description && (
                                        <p className="text-xs text-gray-500 mt-1">
                                            <AutoFont text={service.description} />
                                        </p>
                                    )}
                                </div>
                            </div>
                            <p className="text-xs text-gray-500">
                                {service.items.length}{" "}
                                {service.items.length === 1
                                    ? "Treatment"
                                    : "Treatments"}{" "}
                                Available
                            </p>
                        </div>

                        {/* Featured Services */}
                        {service.items.length > 0 ? (
                            <ul className="divide-y divide-gray-100">
                                {featuredItems.map((item, idx) => (
                                    <li key={idx}>
                                        <div className="flex justify-between items-center py-4 px-6 hover:bg-gray-50 transition-colors">
                                            <div className="flex flex-col">
                                                <span className="text-gray-900 font-medium">
                                                    <AutoFont text={item.name} />
                                                </span>
                                                <span className="mt-1 inline-block w-fit text-[10px] px-2 py-0.5 rounded-full bg-pink-100 text-pink-600 font-semibold uppercase tracking-wide">
                                                    Popular
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {item.discount_price ? (
                                                    <>
                                                        <span className="text-gray-400 line-through text-sm font-medium">
                                                            ${item.full_price}
                                                        </span>
                                                        <span className="text-lg font-bold text-gray-900">
                                                            ${item.discount_price}
                                                        </span>
                                                    </>
                                                ) : (
                                                    <span className="text-lg font-bold text-gray-900">
                                                        ${item.full_price}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="p-6 text-center text-gray-400 text-sm">
                                No services available in this category yet.
                            </div>
                        )}

                        {/* Footer → link to full category page */}
                        <div className="p-4 bg-gray-50 border-t border-gray-100">
                            <Link
                                href={`/category/category-details/${service.slug}`}
                                scroll={true}
                                className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-gray-700 hover:text-gray-900 transition-colors"
                            >
                                View All Details{" "}
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </motion.div>
                );
            })}
        </motion.div>
    );
}