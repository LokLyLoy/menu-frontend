"use client";

import React from "react";
import { X, Edit, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const ModernModal = ({ 
    isOpen, 
    onClose, 
    title, 
    children, 
    onEdit, 
    onDelete,
    editLabel = "Edit",
    deleteLabel = "Delete",
    showActions = true 
}) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        className="absolute inset-0 bg-black/60 backdrop-blur-md"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={onClose}
                    />

                    {/* Enhanced Modal */}
                    <motion.div
                        className="relative bg-white w-full max-w-5xl max-h-[95vh] rounded-3xl shadow-2xl overflow-hidden border border-gray-200 backdrop-blur-sm"
                        initial={{ opacity: 0, scale: 0.9, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 30 }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                    >
                        {/* Enhanced Header */}
                        <div className="px-8 py-8 bg-gradient-to-br from-gray-50 via-white to-gray-50 border-b border-gray-100">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-3xl font-bold text-gray-900 tracking-tight mb-2">
                                        {title}
                                    </h2>
                                    <div className="h-1 w-20 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full"></div>
                                </div>
                                <button
                                    onClick={onClose}
                                    className="p-3 rounded-2xl hover:bg-gray-100 transition-all duration-200 group shadow-sm border border-gray-200"
                                >
                                    <X className="w-6 h-6 text-gray-500 group-hover:text-gray-700 transition-colors" />
                                </button>
                            </div>
                        </div>

                        {/* Enhanced Content */}
                        <div className="px-8 py-8 max-h-[65vh] overflow-y-auto scrollbar-hide">
                            {children}
                        </div>

                        {/* Enhanced Footer */}
                        {showActions && (
                            <div className="px-8 py-8 bg-gradient-to-r from-gray-50 to-white border-t border-gray-100 flex justify-end gap-4">
                                {onDelete && (
                                    <button
                                        onClick={onDelete}
                                        className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-white border-2 border-red-200 text-red-600 font-semibold hover:bg-red-50 hover:border-red-300 transition-all duration-200 shadow-lg hover:shadow-xl"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                        {deleteLabel}
                                    </button>
                                )}
                                {onEdit && (
                                    <button
                                        onClick={onEdit}
                                        className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-gradient-to-r from-gray-800 to-gray-900 text-white font-semibold hover:from-gray-700 hover:to-gray-800 transition-all duration-200 shadow-lg hover:shadow-xl"
                                    >
                                        <Edit className="w-5 h-5" />
                                        {editLabel}
                                    </button>
                                )}
                                <button
                                    onClick={onClose}
                                    className="px-6 py-3 rounded-2xl bg-white border-2 border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 shadow-lg hover:shadow-xl"
                                >
                                    Close
                                </button>
                            </div>
                        )}
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default ModernModal;
