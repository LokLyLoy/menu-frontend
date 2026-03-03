"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../Sidebar/Sidebar";
import { Pencil, Trash2, Eye, Search, Menu, Plus, Filter, X } from "lucide-react";
import Link from "next/link";
import ModernModal from "../ModernModal/ModernModal";
import Pagination from "../Pagination/Pagination";
import { motion, AnimatePresence } from "framer-motion";
import { useAutoFont } from "@/hooks/useAutoFont";
import { getAdminTokenSync } from "@/utils/auth";
import { getServices, deleteService } from "@/utils/apiClient";
import NotificationBar, { useNotifications } from "../NotificationBar/NotificationBar";

// Helper component for auto font text
const AutoFontText = ({ text, className = "" }) => {
    const { fontClass } = useAutoFont(text);
    return <span className={`${fontClass} ${className}`}>{text}</span>;
};

export default function ListServices() {
    const router = useRouter();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [selectedService, setSelectedService] = useState(null);
    const [deleteId, setDeleteId] = useState(null);
    const [services, setServices] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(false);
    
    // Notification system
    const { notifications, addNotification, removeNotification } = useNotifications();
    
    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);

    // Fetch services
    const fetchServices = async () => {
        try {
            setLoading(true);
            const servicesData = await getServices();
            const formattedServices = servicesData.map((s) => ({
                ...s,
                category: s.category || { name: "—" },
                featured: s.featured || false,
            }));
            setServices(formattedServices);
        } catch (error) {
            console.error("Error fetching services:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchServices();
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
                title: action === 'add' ? 'Service Added' : action === 'edit' ? 'Service Updated' : 'Service Deleted',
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
        try {
            const token = getAdminTokenSync();
            if (!token) {
                router.replace("/admin/login");
                return;
            }

            const serviceToDelete = services.find(s => s.id === deleteId);
            await deleteService(deleteId);
            setServices((prev) => prev.filter((s) => s.id !== deleteId));
            
            // Show success notification
            addNotification({
                type: 'success',
                action: 'delete',
                title: 'Service Deleted',
                message: `"${serviceToDelete?.name || 'Service'}" has been successfully deleted.`
            });
        } catch (error) {
            console.error("Error deleting service:", error);
            
            // Show error notification
            addNotification({
                type: 'error',
                action: 'delete',
                title: 'Delete Failed',
                message: 'Failed to delete service. Please try again.'
            });
        } finally {
            setIsConfirmOpen(false);
            setDeleteId(null);
        }
    };

    const handleView = (service) => {
        setSelectedService(service);
        setIsModalOpen(true);
    };

    const filteredServices = services.filter(
        (service) =>
            service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (service.category?.name || "").toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Pagination calculations
    const totalPages = Math.ceil(filteredServices.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentServices = filteredServices.slice(startIndex, endIndex);

    // Debug pagination
    console.log('Pagination Debug:', {
        totalServices: services.length,
        filteredServices: filteredServices.length,
        itemsPerPage,
        totalPages,
        currentPage,
        startIndex,
        endIndex,
        currentServicesLength: currentServices.length
    });

    // Reset to first page when search changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-pink-50/60 via-white to-slate-50">
            {/* Mobile Hamburger */}
            <div className="fixed top-4 left-4 z-30 md:hidden">
                <button onClick={() => setSidebarOpen(true)} className="p-2 bg-white rounded-md shadow-md">
                    <Menu className="w-6 h-6" />
                </button>
            </div>

            {/* Sidebar */}
            <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

            {/* Overlay */}
            {sidebarOpen && <div className="fixed inset-0 z-10 md:hidden bg-black/20 backdrop-blur-sm" onClick={() => setSidebarOpen(false)}></div>}

            {/* Main content */}
            <main className="flex-1 p-6 md:ml-64 bg-gradient-to-br from-pink-50/40 via-white to-slate-50 min-h-screen">
                {/* Header */}
                <div className="mb-8">
                    <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-pink-500">
                        Skincare treatments
                    </p>
                    <h1 className="text-3xl font-semibold text-slate-900 mb-1">
                        Manage treatments
                    </h1>
                    <p className="text-slate-500 text-sm">
                        View, edit, and organize the skincare treatments displayed in your client menu.
                    </p>
                </div>

                {/* Search + Add Button */}
                <div className="flex flex-col lg:flex-row lg:items-center gap-4 mb-6">
                    <div className="relative flex-1 max-w-md">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search by name or category..."
                            value={searchTerm}
                            onChange={handleSearch}
                            className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl shadow-sm placeholder-slate-400 bg-white/90 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent transition-all duration-200"
                        />
                    </div>

                    <Link href="/admin/add-services">
                        <button className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white font-medium rounded-xl hover:bg-pink-600 transition-all duration-200 shadow-md hover:shadow-lg">
                            <Plus className="w-5 h-5" />
                            Add Service
                        </button>
                    </Link>

                    {loading && (
                        <div className="flex items-center gap-2 text-pink-600">
                            <div className="w-5 h-5 border-2 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
                            <span className="text-sm font-medium">Loading treatments…</span>
                        </div>
                    )}
                </div>

                {/* Services Table */}
                <div className="bg-white/95 rounded-2xl shadow-lg shadow-pink-50 border border-pink-50 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gradient-to-r from-pink-50/80 via-white to-slate-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-[0.18em]">
                                        №
                                    </th>
                                    <th className="px-6 py-4 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-[0.18em]">
                                        Treatment
                                    </th>
                                    <th className="px-6 py-4 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-[0.18em]">
                                        Category
                                    </th>
                                    <th className="px-6 py-4 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-[0.18em]">
                                        Full price
                                    </th>
                                    <th className="px-6 py-4 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-[0.18em]">
                                        Discount
                                    </th>
                                    <th className="px-6 py-4 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-[0.18em]">
                                        Signature
                                    </th>
                                    <th className="px-6 py-4 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-[0.18em]">
                                        Description
                                    </th>
                                    <th className="px-6 py-4 text-center text-[11px] font-semibold text-slate-500 uppercase tracking-[0.18em]">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-100">
                                {currentServices.length > 0 ? (
                                    currentServices.map((service, index) => (
                                        <motion.tr 
                                            key={service.id}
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
                                                    <AutoFontText text={service.name} />
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-pink-50 text-pink-700 border border-pink-100">
                                                    <AutoFontText text={service.category?.name || "—"} />
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-medium">
                                                ${service.full_price?.toFixed(2)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                                                {service.discount_price ? (
                                                    <span className="text-pink-600 font-medium">
                                                        ${service.discount_price.toFixed(2)}
                                                    </span>
                                                ) : (
                                                    <span className="text-slate-400">—</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {service.featured ? (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-pink-50 text-pink-700 border border-pink-100">
                                                        ⭐ Signature
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600">
                                                        <X className="w-3 h-3 mr-1" />
                                                        Standard
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-slate-500 max-w-xs truncate">
                                                <AutoFontText text={service.description || "No description"} />
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button 
                                                        onClick={() => handleView(service)} 
                                                        className="p-2 rounded-lg hover:bg-pink-50 text-pink-600 transition-colors duration-200"
                                                        title="View Details"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </button>

                                                    <Link href={`/admin/edit-services/${service.id}`}>
                                                        <button 
                                                            className="p-2 rounded-lg hover:bg-emerald-50 text-emerald-600 transition-colors duration-200"
                                                            title="Edit Service"
                                                        >
                                                            <Pencil className="w-4 h-4" />
                                                        </button>
                                                    </Link>

                                                    <button 
                                                        onClick={() => handleDeleteClick(service.id)} 
                                                        className="p-2 rounded-lg hover:bg-rose-50 text-rose-600 transition-colors duration-200"
                                                        title="Delete Service"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="8" className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center">
                                                <div className="w-16 h-16 bg-pink-50 rounded-full flex items-center justify-center mb-4">
                                                    <Search className="w-8 h-8 text-pink-300" />
                                                </div>
                                                <h3 className="text-lg font-medium text-slate-900 mb-2">
                                                    No skincare treatments found
                                                </h3>
                                                <p className="text-slate-500 text-sm max-w-sm mx-auto">
                                                    Refine your search or create a new treatment to keep your menu fresh.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="mt-6">
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={setCurrentPage}
                            itemsPerPage={itemsPerPage}
                            totalItems={filteredServices.length}
                        />
                    </div>
                )}
            </main>

            {/* Enhanced View Modal */}
            <ModernModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                title="Service Details"
                onEdit={() => {
                    setIsModalOpen(false);
                    // Navigate to edit page
                    window.location.href = `/admin/edit-services/${selectedService?.id}`;
                }}
                onDelete={() => {
                    setIsModalOpen(false);
                    handleDeleteClick(selectedService?.id);
                }}
                showActions={true}
            >
                {selectedService && (
                    <div className="space-y-8">
                        {/* Enhanced Service Header */}
                        <div className="bg-gradient-to-br from-pink-50 via-rose-50 to-amber-50 rounded-2xl p-8 border border-pink-100 shadow-sm">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex-1">
                                    <h3 className="text-3xl font-bold text-slate-900 mb-3 leading-tight">
                                        <AutoFontText text={selectedService.name} className="text-3xl font-bold" />
                                    </h3>
                                    <div className="flex flex-wrap items-center gap-3">
                                        <span className="inline-flex items-center px-4 py-2 rounded-full text-xs font-medium bg-pink-50 text-pink-700 border border-pink-200">
                                            <AutoFontText text={selectedService.category?.name || "No Category"} />
                                        </span>
                                        {selectedService.featured && (
                                            <span className="inline-flex items-center px-4 py-2 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
                                                ⭐ <AutoFontText text="Signature treatment" />
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-2xl font-bold text-slate-900 mb-1">
                                        ${selectedService.discount_price ? selectedService.discount_price.toFixed(2) : selectedService.full_price?.toFixed(2)}
                                    </div>
                                    {selectedService.discount_price && (
                                        <div className="text-sm text-slate-400 line-through">
                                            ${selectedService.full_price?.toFixed(2)}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Enhanced Info Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Pricing Details */}
                            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                                <h4 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-3">
                                    <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center">
                                        💰
                                    </div>
                                    <AutoFontText text="Pricing Details" />
                                </h4>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                                        <span className="text-slate-600 font-medium">
                                            <AutoFontText text="Full Price" />
                                        </span>
                                        <span className="font-bold text-slate-900 text-lg">
                                            ${selectedService.full_price?.toFixed(2)}
                                        </span>
                                    </div>
                                    {selectedService.discount_price && (
                                        <div className="flex justify-between items-center py-2 border-b border-slate-100">
                                            <span className="text-slate-600 font-medium">
                                                <AutoFontText text="Discount Price" />
                                            </span>
                                            <span className="font-bold text-pink-600 text-lg">
                                                ${selectedService.discount_price.toFixed(2)}
                                            </span>
                                        </div>
                                    )}
                                    {selectedService.discount_price && (
                                        <div className="flex justify-between items-center py-2">
                                            <span className="text-slate-600 font-medium">
                                                <AutoFontText text="You Save" />
                                            </span>
                                            <span className="font-bold text-emerald-600">
                                                ${(selectedService.full_price - selectedService.discount_price).toFixed(2)}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Duration & Additional Info */}
                            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                                <h4 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-3">
                                    <div className="w-8 h-8 bg-pink-50 rounded-lg flex items-center justify-center">
                                        ⏱️
                                    </div>
                                    <AutoFontText text="Service Info" />
                                </h4>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                                        <span className="text-slate-600 font-medium">
                                            <AutoFontText text="Duration" />
                                        </span>
                                        <span className="font-semibold text-slate-900">
                                            <AutoFontText text={selectedService.duration || "Not specified"} />
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center py-2 border-b border-slate-100">
                                        <span className="text-slate-600 font-medium">
                                            <AutoFontText text="Status" />
                                        </span>
                                        <span className={`font-semibold ${selectedService.featured ? 'text-pink-600' : 'text-slate-600'}`}>
                                            <AutoFontText text={selectedService.featured ? "Signature" : "Standard"} />
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center py-2">
                                        <span className="text-slate-600 font-medium">
                                            <AutoFontText text="Category" />
                                        </span>
                                        <span className="font-semibold text-gray-900">
                                            <AutoFontText text={selectedService.category?.name || "Uncategorized"} />
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Enhanced Description */}
                        {selectedService.description && (
                            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                                <h4 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-3">
                                    <div className="w-8 h-8 bg-rose-50 rounded-lg flex items-center justify-center">
                                    📝
                                    </div>
                                    <AutoFontText text="Description" />
                                </h4>
                                <div className="prose prose-gray max-w-none">
                                    <p className="text-slate-700 leading-relaxed text-base">
                                        <AutoFontText text={selectedService.description} />
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Enhanced Benefits */}
                        {selectedService.benefits && selectedService.benefits.length > 0 && (
                            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                                <h4 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-3">
                                    <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center">
                                        ✨
                                    </div>
                                    <AutoFontText text="Benefits" />
                                </h4>
                                <ul className="space-y-3">
                                    {(Array.isArray(selectedService.benefits) ? selectedService.benefits : selectedService.benefits.split(", ")).map((benefit, i) => (
                                        <li key={i} className="flex items-start gap-3 p-3 bg-emerald-50 rounded-lg">
                                            <span className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0 mt-0.5">
                                                ✓
                                            </span>
                                            <span className="text-slate-800 font-medium text-sm">
                                                <AutoFontText text={benefit} />
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Enhanced Procedure */}
                        {selectedService.procedure && selectedService.procedure.length > 0 && (
                            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                                <h4 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-3">
                                    <div className="w-8 h-8 bg-pink-50 rounded-lg flex items-center justify-center">
                                        🔄
                                    </div>
                                    <AutoFontText text="Procedure" />
                                </h4>
                                <ol className="space-y-4">
                                    {(Array.isArray(selectedService.procedure) ? selectedService.procedure : selectedService.procedure.split(", ")).map((step, i) => (
                                        <li key={i} className="flex items-start gap-4 p-4 bg-pink-50 rounded-lg">
                                            <span className="w-8 h-8 bg-pink-500 text-white rounded-full flex items-center justifyCenter text-sm font-bold flex-shrink-0">
                                                {i + 1}
                                            </span>
                                            <span className="text-slate-800 font-medium leading-relaxed text-sm">
                                                <AutoFontText text={step} />
                                            </span>
                                        </li>
                                    ))}
                                </ol>
                            </div>
                        )}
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
                                Delete skincare treatment?
                            </h2>
                            <p className="text-slate-600 mb-5 text-sm">
                                This will remove the treatment from your list. It will no longer appear on the
                                online menu for clients.
                            </p>
                            <div className="flex justify-center gap-3">
                                <button onClick={() => setIsConfirmOpen(false)} className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition">
                                    Cancel
                                </button>
                                <button onClick={confirmDelete} className="px-4 py-2 rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition">
                                    Delete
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
