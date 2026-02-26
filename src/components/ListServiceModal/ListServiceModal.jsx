"use client";

import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Modal({ isOpen, onClose, title, children, onEdit, onDelete }) {
    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Overlay */}
                    <motion.div
                        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        onClick={onClose}
                    />

                    {/* Modal */}
                    <motion.div
                        className="relative bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden"
                        initial={{ opacity: 0, scale: 0.9, y: 40 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 40 }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                    >
                        {/* Header */}
                        <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-b from-gray-50 to-white">
                            <div className="flex items-center justify-between">
                                <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">
                                    {title}
                                </h2>
                                <button
                                    onClick={onClose}
                                    className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200 group"
                                >
                                    <X className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" />
                                </button>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="px-8 py-8 text-gray-600 leading-relaxed max-h-96 overflow-y-auto">
                            {children}
                        </div>

                        {/* Footer */}
                        <div className="px-5 py-3 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-3">
                            <button
                                onClick={onDelete}
                                className="px-3 py-2 rounded-lg bg-white border border-red-200 text-red-600 font-medium hover:bg-red-50 hover:border-red-300 transition-all duration-200"
                            >
                                Delete
                            </button>
                            <button
                                onClick={onEdit}
                                className="px-3 py-2 rounded-lg bg-gray-900 text-white font-medium hover:bg-gray-800 transition-all duration-200 shadow-sm"
                            >
                                Edit
                            </button>
                            <button
                                onClick={onClose}
                                className="px-3 py-2 rounded-lg bg-white border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 hover:border-gray-300 transition-all duration-200"
                            >
                                Close
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
