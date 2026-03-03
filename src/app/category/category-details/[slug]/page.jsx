"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Layers } from "lucide-react";
import { useEffect, useState } from "react";
import { getCategories, getServices } from "@/utils/apiClient";
import AutoFont from "@/components/AutoFont/AutoFont";
import SmartText from "@/components/AutoFont/SmartText";
import { generateSlug } from "@/utils/fontUtils";

export default function CategoryDetailsPage() {
    const router = useRouter();
    const { slug } = useParams();
    const [category, setCategory] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCategoryDetails = async () => {
            try {
                // Fetch categories
                const categories = await getCategories();

                // Find current category by slug
                const matchedCat = categories.find(
                    (cat) => (cat.slug || generateSlug(cat.name)) === slug
                );

                // Fetch all services
                const services = await getServices();

                // Filter services for this category
                let items = services
                    .filter(
                        (s) =>
                            s.category &&
                            ((s.category.slug && s.category.slug === slug) ||
                                (s.category.name &&
                                    generateSlug(s.category.name) === slug))
                    )
                    .map((s) => ({
                        name: s.name,
                        full_price: s.full_price,
                        discount_price: s.discount_price,
                        featured: s.featured || false,
                        description: s.description,
                    }));

                // Sort featured services first
                items = items.sort((a, b) => b.featured - a.featured);

                if (matchedCat) {
                    setCategory({
                        name: matchedCat.name,
                        slug,
                        icon: matchedCat.icon ? (
                            <img
                                src={matchedCat.icon}
                                alt={matchedCat.name}
                                className="w-10 h-10 object-contain"
                                onError={(e) => {
                                    e.target.style.display = "none";
                                }}
                            />
                        ) : (
                            <Layers className="w-6 h-6 text-gray-300" />
                        ),
                        items,
                    });
                } else {
                    setCategory(null);
                }
            } catch (err) {
                console.error("Failed to fetch category details:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchCategoryDetails();
    }, [slug]);

    const handleBack = () => {
        // Always go back to homepage
        router.push("/");
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-pink-50/60 via-white to-white flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <span className="h-9 w-9 rounded-full border-2 border-pink-200 border-t-pink-500 animate-spin" />
                    <p className="text-sm font-medium text-gray-500 tracking-wide">
                        Preparing your skincare treatments…
                    </p>
                </div>
            </div>
        );
    }

    if (!category) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-pink-50/60 via-white to-slate-50 flex items-center justify-center p-8">
                <div className="text-center max-w-md space-y-6">
                    <div className="w-20 h-20 mx-auto bg-pink-50 rounded-full flex items-center justify-center border border-pink-100">
                        <Layers size={32} className="text-pink-300" />
                    </div>
                    <div className="space-y-2">
                        <h1 className="text-2xl font-bold text-slate-900">Skincare category not found</h1>
                        <p className="text-slate-600 text-sm">
                            The treatment category you are looking for doesn&apos;t exist, has been
                            renamed, or is no longer part of the online menu.
                        </p>
                    </div>
                    <button
                        onClick={handleBack}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-full hover:bg-pink-600 transition-colors font-medium shadow-sm"
                    >
                        <ArrowLeft size={20} /> Back to skincare menu
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-pink-50/60 via-white to-white">
            {/* Top bar */}
            <div className="bg-white/80 border-b border-pink-50/80 backdrop-blur-sm">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
                    <button
                        onClick={handleBack}
                        className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-full border border-slate-100 transition-colors"
                    >
                        <ArrowLeft size={18} /> Back to all categories
                    </button>
                    <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Online skincare menu
                    </span>
                </div>
            </div>

            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
                {/* Category hero */}
                <section className="mb-10">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                        <div className="w-18 h-18 sm:w-20 sm:h-20 bg-white shadow-md shadow-pink-50 rounded-3xl flex items-center justify-center border border-pink-100/70">
                            {category.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-pink-500 mb-1">
                                Skincare category
                            </p>
                            <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight">
                                <AutoFont text={category.name} />
                            </h1>
                            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                                <span className="inline-flex items-center gap-1 rounded-full bg-pink-50 px-3 py-1 text-pink-700 font-medium border border-pink-100">
                                    <span className="h-1.5 w-1.5 rounded-full bg-pink-400" />
                                    {category.items.length}{" "}
                                    {category.items.length === 1 ? "treatment" : "treatments"} in
                                    this category
                                </span>
                                <span className="inline-flex items-center rounded-full bg-slate-50 px-3 py-1 text-slate-500 border border-slate-100">
                                    Perfect for curated facial and skin concern menus
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Services List */}
                <section className="space-y-4">
                    {category.items.map((item, idx) => {
                        const serviceSlug = generateSlug(item.name);

                        return (
                            <Link
                                key={idx}
                                href={`/service/service-details/${serviceSlug}`}
                                className="block group"
                            >
                                <div className="flex justify-between items-start gap-4 bg-white/90 rounded-2xl shadow-sm shadow-pink-50 border border-pink-50 p-5 sm:p-6 transition-all duration-300 group-hover:shadow-xl group-hover:shadow-pink-100/70 group-hover:-translate-y-1">
                                    <div className="flex-1 min-w-0">
                                        <h2 className="text-base sm:text-lg font-semibold text-slate-900">
                                            <AutoFont text={item.name} />
                                        </h2>
                                        {item.featured && (
                                            <span className="mt-1 inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-pink-50 text-pink-600 font-semibold uppercase tracking-wide border border-pink-100">
                                                <span className="h-1.5 w-1.5 rounded-full bg-pink-400" />
                                                Signature treatment
                                            </span>
                                        )}
                                        {item.description && (
                                            <p className="text-slate-500 text-xs sm:text-sm mt-2 leading-relaxed line-clamp-3">
                                                <SmartText text={item.description} />
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex flex-col items-end shrink-0">
                                        {item.discount_price ? (
                                            <>
                                                <span className="text-xs text-slate-400 line-through">
                                                    ${item.full_price}
                                                </span>
                                                <span className="text-lg font-semibold text-slate-900">
                                                    ${item.discount_price}
                                                </span>
                                            </>
                                        ) : (
                                            <span className="text-lg font-semibold text-slate-900">
                                                ${item.full_price}
                                            </span>
                                        )}
                                        <span className="mt-1 text-[10px] text-slate-400">
                                            Tap for full treatment details
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </section>
            </div>
        </div>
    );
}
