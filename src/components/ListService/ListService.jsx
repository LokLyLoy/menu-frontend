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
        <div className="flex min-h-screen bg-gray-30">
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
            <main className="flex-1 p-6 md:ml-64 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Manage Services</h1>
                    <p className="text-gray-600">View, edit, and manage your service offerings</p>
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
                            className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl shadow-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                        />
                    </div>

                    <Link href="/admin/add-services">
                        <button className="flex items-center gap-2 px-6 py-3 bg-gray-800 text-white font-medium rounded-xl hover:bg-gray-700 transition-all duration-200 shadow-lg hover:shadow-xl">
                            <Plus className="w-5 h-5" />
                            Add Service
                        </button>
                    </Link>

                    {loading && (
                        <div className="flex items-center gap-2 text-blue-600">
                            <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                            <span className="text-sm font-medium">Loading...</span>
                        </div>
                    )}
                </div>

                {/* Services Table */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">№</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Service Name</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Category</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Full Price</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Discount</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Featured</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Description</th>
                                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {currentServices.length > 0 ? (
                                    currentServices.map((service, index) => (
                                        <motion.tr 
                                            key={service.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.2, delay: index * 0.05 }}
                                            className="hover:bg-gray-50 transition-colors duration-200"
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {startIndex + index + 1}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-gray-900">
                                                    <AutoFontText text={service.name} />
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                    <AutoFontText text={service.category?.name || "—"} />
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                                                ${service.full_price?.toFixed(2)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {service.discount_price ? (
                                                    <span className="text-green-600 font-medium">${service.discount_price.toFixed(2)}</span>
                                                ) : (
                                                    <span className="text-gray-400">—</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {service.featured ? (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                                        ⭐ Featured
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                                        <X className="w-3 h-3 mr-1" />
                                                        Not Featured
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                                                <AutoFontText text={service.description || "No description"} />
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button 
                                                        onClick={() => handleView(service)} 
                                                        className="p-2 rounded-lg hover:bg-blue-100 text-blue-600 transition-colors duration-200"
                                                        title="View Details"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </button>

                                                    <Link href={`/admin/edit-services/${service.id}`}>
                                                        <button 
                                                            className="p-2 rounded-lg hover:bg-green-100 text-green-600 transition-colors duration-200"
                                                            title="Edit Service"
                                                        >
                                                            <Pencil className="w-4 h-4" />
                                                        </button>
                                                    </Link>

                                                    <button 
                                                        onClick={() => handleDeleteClick(service.id)} 
                                                        className="p-2 rounded-lg hover:bg-red-100 text-red-600 transition-colors duration-200"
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
                                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                                    <Search className="w-8 h-8 text-gray-400" />
                                                </div>
                                                <h3 className="text-lg font-medium text-gray-900 mb-2">No services found</h3>
                                                <p className="text-gray-500">Try adjusting your search criteria or add a new service.</p>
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
                        <div className="bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 rounded-2xl p-8 border border-blue-100 shadow-sm">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex-1">
                                    <h3 className="text-3xl font-bold text-gray-900 mb-3 leading-tight">
                                        <AutoFontText text={selectedService.name} className="text-3xl font-bold" />
                                    </h3>
                                    <div className="flex flex-wrap items-center gap-3">
                                        <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-blue-100 text-blue-800 border border-blue-200">
                                            <AutoFontText text={selectedService.category?.name || "No Category"} />
                                        </span>
                                        {selectedService.featured && (
                                            <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
                                                ⭐ <AutoFontText text="Featured Service" />
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-2xl font-bold text-gray-900 mb-1">
                                        ${selectedService.discount_price ? selectedService.discount_price.toFixed(2) : selectedService.full_price?.toFixed(2)}
                                    </div>
                                    {selectedService.discount_price && (
                                        <div className="text-sm text-gray-500 line-through">
                                            ${selectedService.full_price?.toFixed(2)}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Enhanced Info Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Pricing Details */}
                            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                                <h4 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-3">
                                    <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                        💰
                                    </div>
                                    <AutoFontText text="Pricing Details" />
                                </h4>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                        <span className="text-gray-600 font-medium">
                                            <AutoFontText text="Full Price" />
                                        </span>
                                        <span className="font-bold text-gray-900 text-lg">
                                            ${selectedService.full_price?.toFixed(2)}
                                        </span>
                                    </div>
                                    {selectedService.discount_price && (
                                        <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                            <span className="text-gray-600 font-medium">
                                                <AutoFontText text="Discount Price" />
                                            </span>
                                            <span className="font-bold text-green-600 text-lg">
                                                ${selectedService.discount_price.toFixed(2)}
                                            </span>
                                        </div>
                                    )}
                                    {selectedService.discount_price && (
                                        <div className="flex justify-between items-center py-2">
                                            <span className="text-gray-600 font-medium">
                                                <AutoFontText text="You Save" />
                                            </span>
                                            <span className="font-bold text-red-600">
                                                ${(selectedService.full_price - selectedService.discount_price).toFixed(2)}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Duration & Additional Info */}
                            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                                <h4 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-3">
                                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                        ⏱️
                                    </div>
                                    <AutoFontText text="Service Info" />
                                </h4>
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                        <span className="text-gray-600 font-medium">
                                            <AutoFontText text="Duration" />
                                        </span>
                                        <span className="font-semibold text-gray-900">
                                            <AutoFontText text={selectedService.duration || "Not specified"} />
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                        <span className="text-gray-600 font-medium">
                                            <AutoFontText text="Status" />
                                        </span>
                                        <span className={`font-semibold ${selectedService.featured ? 'text-green-600' : 'text-gray-600'}`}>
                                            <AutoFontText text={selectedService.featured ? "Active" : "Available"} />
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center py-2">
                                        <span className="text-gray-600 font-medium">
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
                            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                                <h4 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-3">
                                    <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                                    📝
                                    </div>
                                    <AutoFontText text="Description" />
                                </h4>
                                <div className="prose prose-gray max-w-none">
                                    <p className="text-gray-700 leading-relaxed text-base">
                                        <AutoFontText text={selectedService.description} />
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Enhanced Benefits */}
                        {selectedService.benefits && selectedService.benefits.length > 0 && (
                            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                                <h4 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-3">
                                    <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                                        ✨
                                    </div>
                                    <AutoFontText text="Benefits" />
                                </h4>
                                <ul className="space-y-3">
                                    {(Array.isArray(selectedService.benefits) ? selectedService.benefits : selectedService.benefits.split(", ")).map((benefit, i) => (
                                        <li key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                                            <span className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0 mt-0.5">
                                                ✓
                                            </span>
                                            <span className="text-gray-700 font-medium">
                                                <AutoFontText text={benefit} />
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Enhanced Procedure */}
                        {selectedService.procedure && selectedService.procedure.length > 0 && (
                            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                                <h4 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-3">
                                    <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                                        🔄
                                    </div>
                                    <AutoFontText text="Procedure" />
                                </h4>
                                <ol className="space-y-4">
                                    {(Array.isArray(selectedService.procedure) ? selectedService.procedure : selectedService.procedure.split(", ")).map((step, i) => (
                                        <li key={i} className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                                            <span className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                                                {i + 1}
                                            </span>
                                            <span className="text-gray-700 font-medium leading-relaxed">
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
                            <h2 className="text-lg font-semibold text-gray-800 mb-3">Confirm Deletion</h2>
                            <p className="text-gray-600 mb-5">Are you sure you want to delete this service?</p>
                            <div className="flex justify-center gap-3">
                                <button onClick={() => setIsConfirmOpen(false)} className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-700 transition">
                                    Cancel
                                </button>
                                <button onClick={confirmDelete} className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition">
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
