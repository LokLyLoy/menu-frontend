"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { Save, ArrowLeft, Layers, FileText, Trash2, Image as ImageIcon } from "lucide-react";
import { motion } from "framer-motion";
import { getAdminTokenSync } from "@/utils/auth";
import { getCategory, updateCategory, deleteCategory } from "@/utils/apiClient";
import { useAutoFont } from "@/hooks/useAutoFont";

export default function EditCategoryPage() {
    const router = useRouter();
    const { id } = useParams();
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    const [categoryName, setCategoryName] = useState("");
    const [description, setDescription] = useState("");
    const [icon, setIcon] = useState(""); // Icon field
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [loading, setLoading] = useState(true);

    // Auto font hooks
    const { fontClass: categoryNameFont } = useAutoFont(categoryName);
    const { fontClass: descriptionFont } = useAutoFont(description);

    // Check admin login
    useEffect(() => {
        const token = getAdminTokenSync();
        if (token && token.trim() !== "") {
            setIsLoggedIn(true);
        } else {
            router.replace("/admin/login");
        }
    }, []);

    // Fetch category data by ID
    useEffect(() => {
        if (!id) return;

        const fetchCategory = async () => {
            try {
                const data = await getCategory(id);
                setCategoryName(data.name || "");
                setDescription(data.description || "");
                setIcon(data.icon || ""); // Set icon from API
            } catch (error) {
                console.error("Error fetching category:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCategory();
    }, [id]);

    // Update category
    const handleEditCategory = async (e) => {
        e.preventDefault();
        if (!categoryName) return;

        setIsSubmitting(true);
        try {
            const token = getAdminTokenSync();
            if (!token) {
                router.replace("/admin/login");
                return;
            }

            await updateCategory(id, {
                name: categoryName,
                description,
                icon
            });

            // Redirect with notification parameters
            router.push(`/admin/list-category?action=edit&type=success&name=${encodeURIComponent(categoryName)}`);
        } catch (error) {
            console.error(error);
            alert("Failed to update category.");
        } finally {
            setIsSubmitting(false);
        }
    };

    // Delete category
    const handleDeleteCategory = async () => {
        if (!confirm("Are you sure you want to delete this category?")) return;

        try {
            const token = getAdminTokenSync();
            if (!token) {
                router.replace("/admin/login");
                return;
            }

            await deleteCategory(id);

            // Redirect with notification parameters
            router.push(`/admin/list-category?action=delete&type=success&name=${encodeURIComponent(categoryName)}`);
        } catch (error) {
            console.error(error);
            alert("Failed to delete category.");
        }
    };

    if (!isLoggedIn) return null;
    if (loading) return <p className="p-10 text-center text-gray-500">Loading category...</p>;

    const container = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
    };

    const fadeUp = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
    };

    return (
        <div className="flex min-h-screen bg-gray-50">
            <main className="flex-1 p-6 lg:p-8">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <motion.div className="flex items-center justify-between mb-8" variants={fadeUp}>
                        <div className="flex items-center space-x-4">
                            <Link
                                href="/admin/list-category"
                                className="p-2 rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow duration-200 border border-gray-200"
                            >
                                <ArrowLeft className="h-5 w-5 text-gray-600" />
                            </Link>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Edit Category</h1>
                                <p className="text-gray-500 mt-1">Update category details</p>
                            </div>
                        </div>
                    </motion.div>

                    <div className="grid lg:grid-cols-2 gap-8">
                        {/* Form Section */}
                        <motion.div variants={container} initial="hidden" animate="visible">
                            <motion.div
                                className="bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden"
                                variants={fadeUp}
                            >
                                <div className="bg-gray-100 p-5">
                                    <h2 className="text-lg font-semibold text-gray-800 flex items-center">
                                        <Save className="h-5 w-5 mr-2 text-gray-600" />
                                        Edit Category Details
                                    </h2>
                                </div>

                                <form onSubmit={handleEditCategory} className="p-6 space-y-6">
                                    {/* Category Name */}
                                    <div className="space-y-2">
                                        <label className="font-semibold text-gray-700 flex items-center">
                                            <Layers className="h-4 w-4 mr-2 text-gray-500" />
                                            Category Name
                                        </label>
                                        <input
                                            type="text"
                                            className={`w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-gray-300 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white ${categoryNameFont}`}
                                            value={categoryName}
                                            onChange={(e) => setCategoryName(e.target.value)}
                                            required
                                        />
                                    </div>

                                    {/* Description */}
                                    <div className="space-y-2">
                                        <label className="font-semibold text-gray-700 flex items-center">
                                            <FileText className="h-4 w-4 mr-2 text-gray-500" />
                                            Description
                                        </label>
                                        <textarea
                                            className={`w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-gray-300 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white resize-none ${descriptionFont}`}
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            rows={4}
                                        />
                                    </div>

                                    {/* Icon Input */}
                                    <div className="space-y-2">
                                        <label className="font-semibold text-gray-700 flex items-center">
                                            <ImageIcon className="h-4 w-4 mr-2 text-gray-500" />
                                            Icon URL (optional)
                                        </label>
                                        <input
                                            type="text"
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-gray-300 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                                            placeholder="e.g. https://cdn.example.com/icon.png"
                                            value={icon}
                                            onChange={(e) => setIcon(e.target.value)}
                                        />
                                    </div>

                                    {/* Submit Button */}
                                    <motion.button
                                        type="submit"
                                        className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold shadow hover:shadow-md transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                        disabled={isSubmitting}
                                    >
                                        {isSubmitting ? "Saving Changes..." : "Save Changes"}
                                    </motion.button>
                                </form>

                                {/* Delete Button */}
                                <div className="p-6 pt-0">
                                    <button
                                        onClick={handleDeleteCategory}
                                        className="w-full bg-red-600 text-white py-3 rounded-xl font-semibold shadow hover:shadow-md transition"
                                    >
                                        <Trash2 className="inline-block w-5 h-5 mr-2" />
                                        Delete Category
                                    </button>
                                </div>
                            </motion.div>
                        </motion.div>

                        {/* Live Preview Section */}
                        <motion.div variants={container} initial="hidden" animate="visible">
                            <motion.div
                                className="bg-white rounded-2xl shadow-md border border-gray-200 p-6 space-y-4"
                                variants={fadeUp}
                            >
                                <h2 className="text-lg font-semibold text-gray-800">Live Preview</h2>
                                <div className="border border-gray-200 rounded-xl p-4 bg-gray-50 flex flex-col items-center">
                                    {/* Icon preview */}
                                    {icon ? (
                                        <img
                                            src={icon}
                                            alt="Category Icon"
                                            className="w-14 h-14 object-contain mb-4"
                                            onError={e => { e.target.style.display = 'none'; }}
                                        />
                                    ) : (
                                        <Layers className="mb-4 w-8 h-8 opacity-50" />
                                    )}
                                    <h3 className={`text-xl font-bold text-gray-900 mb-1 ${categoryNameFont}`}>
                                        {categoryName || "Category Name"}
                                    </h3>
                                    {description && (
                                        <p className={`text-gray-700 text-sm mb-2 line-clamp-3 ${descriptionFont}`}>{description}</p>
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