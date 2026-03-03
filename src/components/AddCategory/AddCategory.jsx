"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PlusCircle, ArrowLeft, Layers, FileText, Image as ImageIcon } from "lucide-react";
import { motion } from "framer-motion";
import { getAdminTokenSync } from "@/utils/auth";
import { getCategories, createCategory } from "@/utils/apiClient";
import { useAutoFont } from "@/hooks/useAutoFont";

export default function AddCategoryPage() {
    const router = useRouter();
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    const [categoryName, setCategoryName] = useState("");
    const [description, setDescription] = useState("");
    const [icon, setIcon] = useState("");
    const [categories, setCategories] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    // Auto font hooks
    const { fontClass: categoryNameFont } = useAutoFont(categoryName);
    const { fontClass: descriptionFont } = useAutoFont(description);

    // ✅ Check admin login
    useEffect(() => {
        const token = getAdminTokenSync();
        if (token && token.trim() !== "") {
            setIsLoggedIn(true);
        } else {
            router.replace("/admin/login");
        }
    }, [router]);

    // ✅ Fetch existing categories
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const categoriesData = await getCategories();
                setCategories(categoriesData);
            } catch (err) {
                console.error("Error fetching categories:", err);
            }
        };
        fetchCategories();
    }, []);

    // ✅ Handle Add Category
    const handleAddCategory = async (e) => {
        e.preventDefault();
        if (!categoryName.trim()) return;

        setIsSubmitting(true);
        setError("");

        try {
            const token = getAdminTokenSync();
            if (!token) {
                router.replace("/admin/login");
                return;
            }

            const newCategory = await createCategory({
                name: categoryName,
                description: description,
                icon: icon
            });

            // Add new category to the list
            setCategories([newCategory, ...categories]);
            setCategoryName("");
            setDescription("");
            setIcon("");
            
            // Redirect with notification parameters
            const createdCategoryName = newCategory.name || categoryName;
            router.push(`/admin/list-category?action=add&type=success&name=${encodeURIComponent(createdCategoryName)}`);
        } catch (err) {
            console.error("Error adding category:", err);
            setError(err.message || "Failed to add category. Please check your input.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isLoggedIn) return null;

    // ✅ Animation variants
    const container = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
    };

    const fadeUp = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
    };

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-pink-50/60 via-white to-slate-50">
            <main className="flex-1 p-6 lg:p-8">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <motion.div
                        className="flex items-center justify-between mb-8"
                        variants={fadeUp}
                        initial="hidden"
                        animate="visible"
                    >
                        <div className="flex items-center space-x-4">
                            <Link
                                href="/admin/list-category"
                                className="p-2 rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow duration-200 border border-pink-100"
                            >
                                <ArrowLeft className="h-5 w-5 text-slate-600" />
                            </Link>
                            <div>
                                <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-pink-500">
                                    Skincare categories
                                </p>
                                <h1 className="text-3xl font-semibold text-slate-900 mt-1">
                                    Add new treatment category
                                </h1>
                                <p className="text-slate-500 mt-1 text-sm">
                                    Group facials, peels and advanced treatments into clear menu sections.
                                </p>
                            </div>
                        </div>

                        <div className="hidden md:flex items-center space-x-2 text-xs text-slate-500 bg-white/90 px-4 py-2 rounded-full shadow-sm border border-pink-100">
                            <PlusCircle className="h-4 w-4 text-pink-500" />
                            <span>
                                Total categories:{" "}
                                <strong className="text-slate-800">{categories.length}</strong>
                            </span>
                        </div>
                    </motion.div>

                    {/* Form + Preview */}
                    <div className="grid lg:grid-cols-2 gap-8">
                        {/* Form Section */}
                        <motion.div variants={container} initial="hidden" animate="visible">
                            <motion.div
                                className="bg-white/95 rounded-2xl shadow-md shadow-pink-50 border border-pink-50 overflow-hidden"
                                variants={fadeUp}
                            >
                                <div className="bg-gradient-to-r from-pink-50 via-rose-50 to-amber-50 p-5 border-b border-pink-100/70">
                                    <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                                        <PlusCircle className="h-5 w-5 text-pink-600" />
                                        Category details
                                    </h2>
                                </div>

                                <form onSubmit={handleAddCategory} className="p-6 space-y-6">
                                    {error && (
                                        <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200 p-2 rounded-lg">
                                            {error}
                                        </p>
                                    )}

                                    {/* Category Name */}
                                    <div className="space-y-2">
                                        <label className="font-semibold text-slate-800 flex items-center text-sm">
                                            <Layers className="h-4 w-4 mr-2 text-pink-500" />
                                            Category name
                                        </label>
                                        <input
                                            type="text"
                                            className={`w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-pink-400 focus:border-pink-300 transition-all duration-200 bg-white/90 ${categoryNameFont}`}
                                            placeholder="e.g. Advanced facials"
                                            value={categoryName}
                                            onChange={(e) => setCategoryName(e.target.value)}
                                            required
                                        />
                                    </div>

                                    {/* Description */}
                                    <div className="space-y-2">
                                        <label className="font-semibold text-slate-800 flex items-center text-sm">
                                            <FileText className="h-4 w-4 mr-2 text-pink-500" />
                                            Description
                                        </label>
                                        <textarea
                                            className={`w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-pink-400 focus:border-pink-300 transition-all duration-200 bg-white/90 resize-none ${descriptionFont}`}
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            rows={4}
                                            placeholder="Describe the category..."
                                        />
                                    </div>

                                    {/* Icon Input */}
                                    <div className="space-y-2">
                                        <label className="font-semibold text-slate-800 flex items-center text-sm">
                                            <ImageIcon className="h-4 w-4 mr-2 text-pink-500" />
                                            Icon URL (optional)
                                        </label>
                                        <input
                                            type="text"
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-pink-400 focus:border-pink-300 transition-all duration-200 bg-white/90"
                                            placeholder="e.g. https://cdn.example.com/icon.png"
                                            value={icon}
                                            onChange={(e) => setIcon(e.target.value)}
                                        />
                                    </div>

                                    {/* Submit Button */}
                                    <motion.button
                                        type="submit"
                                        className="w-full bg-slate-900 text-white py-3 rounded-xl font-semibold shadow-sm hover:shadow-md transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-pink-600"
                                        disabled={isSubmitting}
                                    >
                                        {isSubmitting ? "Adding category…" : "Add category"}
                                    </motion.button>
                                </form>
                            </motion.div>
                        </motion.div>

                        {/* Live Preview Section */}
                        <motion.div variants={container} initial="hidden" animate="visible">
                            <motion.div
                                className="bg-white/95 rounded-2xl shadow-md border border-pink-50 p-6 space-y-5"
                                variants={fadeUp}
                            >
                                <h2 className="text-lg font-semibold text-slate-900 flex items-center">
                                    <Layers className="h-5 w-5 mr-2 text-pink-500" /> Live preview
                                </h2>

                                <div className="border border-pink-100 rounded-2xl p-6 bg-pink-50/40 transition-all duration-300 hover:shadow-md">
                                    {categoryName ? (
                                        <>
                                            {icon ? (
                                                <img
                                                    src={icon}
                                                    alt="Category Icon"
                                                    className="w-14 h-14 object-contain mb-4 mx-auto"
                                                    onError={(e) => (e.target.style.display = "none")}
                                                />
                                            ) : (
                                                <Layers className="mx-auto mb-4 w-8 h-8 opacity-50" />
                                            )}
                                            <h3 className={`text-2xl font-bold text-gray-900 mb-2 ${categoryNameFont}`}>
                                                {categoryName}
                                            </h3>
                                            {description ? (
                                                <p className={`text-gray-700 text-sm leading-relaxed ${descriptionFont}`}>
                                                    {description}
                                                </p>
                                            ) : (
                                                <p className="text-gray-400 italic text-sm">
                                                    No description added yet...
                                                </p>
                                            )}
                                        </>
                                    ) : (
                                        <div className="text-center text-gray-400 py-10">
                                            <Layers className="mx-auto mb-3 w-8 h-8 opacity-50" />
                                            <p className="text-sm">Start typing to see preview...</p>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        </motion.div>
                    </div>
                </div>
            </main>
        </div>
    );
}
