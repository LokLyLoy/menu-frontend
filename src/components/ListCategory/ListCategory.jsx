"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../Sidebar/Sidebar";
import { Pencil, Trash2, Eye, Search, Menu, Plus } from "lucide-react";
import Link from "next/link";
import ModernModal from "../ModernModal/ModernModal";
import Pagination from "../Pagination/Pagination";
import { motion, AnimatePresence } from "framer-motion";
import { useAutoFont } from "@/hooks/useAutoFont";
import { getAdminTokenSync } from "@/utils/auth";
import { getCategories, getServices, deleteCategory } from "@/utils/apiClient";
import NotificationBar, { useNotifications } from "../NotificationBar/NotificationBar";

// Helper component for auto font text
const AutoFontText = ({ text, className = "" }) => {
    const { fontClass } = useAutoFont(text);
    return <span className={`${fontClass} ${className}`}>{text}</span>;
};

export default function ListCategory() {
    const router = useRouter();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [deleteId, setDeleteId] = useState(null);

    const [categories, setCategories] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [servicesCount, setServicesCount] = useState({});
    
    // Notification system
    const { notifications, addNotification, removeNotification } = useNotifications();
    
    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);

    // Fetch categories from API
    const fetchCategories = async () => {
        setLoading(true);
        try {
            const [categoriesData, servicesData] = await Promise.all([
                getCategories(),
                getServices()
            ]);
            setCategories(categoriesData);
            
            // Calculate services count for each category
            const countMap = {};
            categoriesData.forEach((category) => {
                const categoryId = category.id;
                const count = servicesData.filter((service) => {
                    // Handle different data types and structures
                    const serviceCategoryId = service.category_id || service.category?.id;
                    return String(serviceCategoryId) === String(categoryId) || 
                           Number(serviceCategoryId) === Number(categoryId);
                }).length;
                countMap[categoryId] = count;
            });
            setServicesCount(countMap);
        } catch (error) {
            console.error("Error fetching categories:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    // Listen for URL parameters to show notifications
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const action = urlParams.get('action');
        const type = urlParams.get('type');
        const name = urlParams.get('name');

        if (action && type && name) {
            addNotification({
                type: type,
                action: action,
                title: action === 'add' ? 'Category Added' : action === 'edit' ? 'Category Updated' : 'Category Deleted',
                message: `"${decodeURIComponent(name)}" has been ${action === 'add' ? 'successfully added' : action === 'edit' ? 'successfully updated' : 'successfully deleted'}.`
            });

            // Clean up URL parameters
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }, [addNotification]);

    const handleSearch = (e) => setSearchTerm(e.target.value);

    const handleDeleteClick = (id) => {
        setDeleteId(id);
        setIsConfirmOpen(true);
    };

    const confirmDelete = async () => {
        setActionLoading(true);
        try {
            const token = getAdminTokenSync();
            if (!token) {
                router.replace("/admin/login");
                return;
            }

            const categoryToDelete = categories.find(c => c.id === deleteId);
            await deleteCategory(deleteId);
            setCategories(categories.filter((c) => c.id !== deleteId));
            
            // Show success notification
            addNotification({
                type: 'success',
                action: 'delete',
                title: 'Category Deleted',
                message: `"${categoryToDelete?.name || 'Category'}" has been successfully deleted.`
            });
        } catch (error) {
            console.error("Error deleting category:", error);
            
            // Show error notification
            addNotification({
                type: 'error',
                action: 'delete',
                title: 'Delete Failed',
                message: 'Failed to delete category. Please try again.'
            });
        } finally {
            setIsConfirmOpen(false);
            setDeleteId(null);
            setActionLoading(false);
        }
    };

    const handleView = (category) => {
        setSelectedCategory(category);
        setIsModalOpen(true);
    };

    const filteredCategories = categories.filter((category) =>
        category.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Pagination calculations
    const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentCategories = filteredCategories.slice(startIndex, endIndex);

    // Reset to first page when search changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    return (
        <div className="flex min-h-screen bg-gray-50">
            {/* Mobile Hamburger */}
            <div className="fixed top-4 left-4 z-30 md:hidden">
                <button
                    onClick={() => setSidebarOpen(true)}
                    className="p-2 bg-white rounded-md shadow-md"
                >
                    <Menu className="w-6 h-6" />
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

            {/* Main content */}
            <main className="flex-1 p-6 md:ml-64 bg-gradient-to-br from-pink-50/60 via-white to-slate-50 min-h-screen">
                {/* Header */}
                <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                    <div>
                        <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-pink-500">
                            Skincare Menu · Admin
                        </p>
                        <h1 className="mt-1 text-3xl font-semibold text-slate-900 tracking-tight">
                            Manage treatment categories
                        </h1>
                        <p className="mt-2 text-sm text-slate-500 max-w-xl">
                            Curate facial, peel and advanced skincare categories so your clients can
                            easily browse your online treatment menu.
                        </p>
                    </div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/80 border border-pink-100 px-3 py-1 shadow-sm">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        <span className="text-[11px] font-medium text-slate-600">
                            {categories.length}{" "}
                            {categories.length === 1 ? "category" : "categories"} live in your menu
                        </span>
                    </div>
                </div>

                {/* Search + Add Button */}
                <div className="flex flex-col lg:flex-row lg:items-center gap-4 mb-6">
                    <div className="relative flex-1 max-w-md">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search by category name..."
                            value={searchTerm}
                            onChange={handleSearch}
                            className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl shadow-sm placeholder-slate-400 bg-white/80 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent transition-all duration-200"
                            disabled={loading || actionLoading}
                        />
                    </div>

                    <Link href="/admin/add-category">
                        <button
                            className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white font-medium rounded-xl hover:bg-pink-600 transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={loading || actionLoading}
                        >
                            <Plus className="w-5 h-5" />
                            Add Category
                        </button>
                    </Link>

                    {(loading || actionLoading) && (
                        <div className="flex items-center gap-2 text-pink-600">
                            <div className="w-5 h-5 border-2 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
                            <span className="text-sm font-medium">Updating categories…</span>
                        </div>
                    )}
                </div>

                {/* Categories Table */}
                <div className="bg-white/90 rounded-2xl shadow-lg shadow-pink-50 border border-slate-200/60 overflow-hidden backdrop-blur-sm">
                    {loading ? (
                        <div className="p-12 text-center">
                            <div className="flex flex-col items-center">
                                <div className="w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                                <p className="text-slate-600 font-medium">Loading skincare categories…</p>
                            </div>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gradient-to-r from-pink-50/80 via-white to-slate-50">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-[0.18em]">№</th>
                                        <th className="px-6 py-4 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-[0.18em]">Category</th>
                                        <th className="px-6 py-4 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-[0.18em]">Description</th>
                                        <th className="px-6 py-4 text-center text-[11px] font-semibold text-slate-500 uppercase tracking-[0.18em]">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-100">
                                    {currentCategories.length > 0 ? (
                                        currentCategories.map((category, index) => (
                                            <motion.tr 
                                                key={category.id}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.2, delay: index * 0.05 }}
                                                className="hover:bg-pink-50/40 transition-colors duration-200"
                                            >
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                                                    {startIndex + index + 1}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-semibold text-slate-900">
                                                        <AutoFontText text={category.name} />
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-slate-500 max-w-xs">
                                                    <div className="truncate">
                                                        <AutoFontText text={category.description || "No description"} />
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <button
                                                            onClick={() => handleView(category)}
                                                            className="p-2 rounded-lg hover:bg-pink-50 text-pink-600 transition-colors duration-200"
                                                            disabled={actionLoading}
                                                            title="View Details"
                                                        >
                                                            <Eye className="w-4 h-4" />
                                                        </button>
                                                        <Link href={`/admin/edit-category/${category.id}`}>
                                                            <button 
                                                                className="p-2 rounded-lg hover:bg-emerald-50 text-emerald-600 transition-colors duration-200"
                                                                title="Edit Category"
                                                            >
                                                                <Pencil className="w-4 h-4" />
                                                            </button>
                                                        </Link>
                                                        <button
                                                            onClick={() => handleDeleteClick(category.id)}
                                                            className="p-2 rounded-lg hover:bg-rose-50 text-rose-600 transition-colors duration-200"
                                                            disabled={actionLoading}
                                                            title="Delete Category"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </motion.tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-12 text-center">
                                                    <div className="flex flex-col items-center">
                                                    <div className="w-16 h-16 bg-pink-50 rounded-full flex items-center justify-center mb-4">
                                                        <Search className="w-8 h-8 text-pink-300" />
                                                    </div>
                                                    <h3 className="text-lg font-medium text-slate-900 mb-2">No skincare categories found</h3>
                                                    <p className="text-slate-500 text-sm max-w-sm mx-auto">
                                                        Refine your search or create a new treatment category to organize your online menu.
                                                    </p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="mt-6">
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={setCurrentPage}
                            itemsPerPage={itemsPerPage}
                            totalItems={filteredCategories.length}
                        />
                    </div>
                )}
            </main>

            {/* View Modal */}
            <ModernModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Category Details"
                onEdit={() => {
                    setIsModalOpen(false);
                    // Navigate to edit page
                    window.location.href = `/admin/edit-category/${selectedCategory?.id}`;
                }}
                onDelete={() => {
                    setIsModalOpen(false);
                    handleDeleteClick(selectedCategory?.id);
                }}
                showActions={true}
            >
                {selectedCategory && (
                    <div className="space-y-6">
                        {/* Category Header */}
                        <div className="bg-gradient-to-r from-pink-50 via-rose-50 to-amber-50 rounded-xl p-6 border border-pink-100/70">
                            <h3 className="text-2xl font-bold text-slate-900 mb-2">
                                <AutoFontText text={selectedCategory.name} />
                            </h3>
                            <div className="flex items-center gap-2">
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-pink-100 text-pink-800">
                                    📁 Skincare category
                                </span>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="bg-white border border-slate-200 rounded-xl p-6">
                            <h4 className="text-lg font-semibold text-slate-900 mb-3 flex items-center gap-2">
                                📝 Category description
                            </h4>
                            <p className="text-slate-600 leading-relaxed text-sm">
                                <AutoFontText text={selectedCategory.description || "No description has been added for this skincare category yet."} />
                            </p>
                        </div>

                        {/* Additional Info */}
                        <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
                            <h4 className="text-lg font-semibold text-slate-900 mb-3 flex items-center gap-2">
                                ℹ️ Category insights
                            </h4>
                            <div className="grid grid-cols-1 gap-4">
                                <div>
                                    <span className="text-sm font-medium text-slate-500">Treatments in this skincare category:</span>
                                    <p className="text-slate-900 font-semibold text-sm">
                                        {servicesCount[selectedCategory.id] || 0}{" "}
                                        {(servicesCount[selectedCategory.id] || 0) === 1 ? "treatment" : "treatments"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </ModernModal>

            {/* Confirm Delete Popup */}
            <AnimatePresence>
                {isConfirmOpen && (
                    <motion.div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            className="bg-white rounded-xl shadow-xl p-6 w-80 text-center"
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            <h2 className="text-lg font-semibold text-slate-800 mb-3">
                                Delete skincare category?
                            </h2>
                            <p className="text-slate-600 mb-5 text-sm">
                                This will remove the skincare category from your admin list. Existing treatments will not be deleted, but may appear uncategorized in your menu.
                            </p>
                            <div className="flex justify-center gap-3">
                                <button
                                    onClick={() => setIsConfirmOpen(false)}
                                    className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                                    disabled={actionLoading}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmDelete}
                                    className="px-4 py-2 rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition"
                                    disabled={actionLoading}
                                >
                                    {actionLoading ? "Deleting..." : "Delete"}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Notification Bar */}
            <NotificationBar 
                notifications={notifications} 
                onRemove={removeNotification} 
            />
        </div>
    );
}
