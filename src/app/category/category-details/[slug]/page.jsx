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
        return <p className="p-10 text-center text-gray-500">Loading services...</p>;
    }

    if (!category) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center p-8">
                <div className="text-center max-w-md space-y-6">
                    <div className="w-20 h-20 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                        <Layers size={32} className="text-gray-400" />
                    </div>
                    <div className="space-y-2">
                        <h1 className="text-2xl font-bold text-gray-900">Category Not Found</h1>
                        <p className="text-gray-600">
                            The category you're looking for doesn't exist or has been removed.
                        </p>
                    </div>
                    <button
                        onClick={handleBack}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                        <ArrowLeft size={20} /> Back to Homepage
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-pink-50 via-white to-white">
            {/* Header */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <button
                            onClick={handleBack}
                            className="inline-flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <ArrowLeft size={20} /> Back
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-5xl mx-auto p-6">
                {/* Header */}
                <div className="flex items-center gap-4 mb-10">
                    <div className="w-16 h-16 bg-white shadow-md rounded-2xl flex items-center justify-center">
                        {category.icon}
                    </div>
                    <div>
                        <h1 className="text-4xl font-bold text-gray-900">
                            <AutoFont text={category.name} />
                        </h1>
                        <p className="text-gray-500 mt-1">
                            {category.items.length} {category.items.length === 1 ? "Treatment" : "Treatments"} Available
                        </p>
                    </div>
                </div>

                {/* Services List */}
                <div className="grid gap-4">
                    {category.items.map((item, idx) => {
                        const serviceSlug = generateSlug(item.name);

                        return (
                            <Link
                                key={idx}
                                href={`/service/service-details/${serviceSlug}`}
                                className="block"
                            >
                                <div className="flex justify-between items-start bg-white rounded-xl shadow hover:shadow-lg border border-gray-100 p-5 transition-all duration-300 hover:bg-gray-50">
                                    <div>
                                        <h2 className="text-lg font-semibold text-gray-900">
                                            <AutoFont text={item.name} />
                                        </h2>
                                        {item.featured && (
                                            <span className="mt-1 inline-block text-[11px] px-2 py-0.5 rounded-full bg-pink-100 text-pink-600 font-semibold uppercase tracking-wide">
                        Popular
                      </span>
                                        )}
                                        {item.description && (
                                            <p className="text-gray-500 text-sm mt-2">
                                                <SmartText text={item.description} />
                                            </p>
                                        )}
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
                            </Link>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
