"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle, AlertCircle, X, Plus, Edit, Trash2 } from "lucide-react";

const NotificationBar = ({ notifications, onRemove }) => {
    return (
        <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
            <AnimatePresence>
                {notifications.map((notification) => (
                    <motion.div
                        key={notification.id}
                        initial={{ opacity: 0, x: 300, scale: 0.8 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 300, scale: 0.8 }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                        className={`relative overflow-hidden rounded-xl shadow-lg border-l-4 ${
                            notification.type === 'success' 
                                ? 'bg-green-50 border-green-500 text-green-800' 
                                : notification.type === 'error'
                                ? 'bg-red-50 border-red-500 text-red-800'
                                : 'bg-yellow-50 border-yellow-500 text-yellow-800'
                        }`}
                    >
                        <div className="p-4">
                            <div className="flex items-start">
                                <div className="flex-shrink-0">
                                    {notification.type === 'success' && (
                                        <CheckCircle className="h-5 w-5 text-green-500" />
                                    )}
                                    {notification.type === 'error' && (
                                        <XCircle className="h-5 w-5 text-red-500" />
                                    )}
                                    {notification.type === 'warning' && (
                                        <AlertCircle className="h-5 w-5 text-yellow-500" />
                                    )}
                                </div>
                                <div className="ml-3 flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        {notification.action === 'add' && (
                                            <Plus className="h-4 w-4" />
                                        )}
                                        {notification.action === 'edit' && (
                                            <Edit className="h-4 w-4" />
                                        )}
                                        {notification.action === 'delete' && (
                                            <Trash2 className="h-4 w-4" />
                                        )}
                                        <p className="text-sm font-semibold">
                                            {notification.title}
                                        </p>
                                    </div>
                                    <p className="text-sm opacity-90">
                                        {notification.message}
                                    </p>
                                </div>
                                <div className="ml-4 flex-shrink-0">
                                    <button
                                        onClick={() => onRemove(notification.id)}
                                        className={`inline-flex rounded-md p-1.5 hover:bg-opacity-20 transition-colors ${
                                            notification.type === 'success' 
                                                ? 'hover:bg-green-600' 
                                                : notification.type === 'error'
                                                ? 'hover:bg-red-600'
                                                : 'hover:bg-yellow-600'
                                        }`}
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                        
                        {/* Progress bar */}
                        <div className={`h-1 w-full ${
                            notification.type === 'success' 
                                ? 'bg-green-200' 
                                : notification.type === 'error'
                                ? 'bg-red-200'
                                : 'bg-yellow-200'
                        }`}>
                            <motion.div
                                className={`h-full ${
                                    notification.type === 'success' 
                                        ? 'bg-green-500' 
                                        : notification.type === 'error'
                                        ? 'bg-red-500'
                                        : 'bg-yellow-500'
                                }`}
                                initial={{ width: "100%" }}
                                animate={{ width: "0%" }}
                                transition={{ duration: notification.duration / 1000, ease: "linear" }}
                            />
                        </div>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};

// Hook for managing notifications
export const useNotifications = () => {
    const [notifications, setNotifications] = useState([]);

    const addNotification = (notification) => {
        const id = Date.now() + Math.random();
        const newNotification = {
            id,
            duration: 5000, // 5 seconds
            ...notification
        };
        
        setNotifications(prev => [...prev, newNotification]);
        
        // Auto remove after duration
        setTimeout(() => {
            removeNotification(id);
        }, newNotification.duration);
    };

    const removeNotification = (id) => {
        setNotifications(prev => prev.filter(notification => notification.id !== id));
    };

    const clearAll = () => {
        setNotifications([]);
    };

    return {
        notifications,
        addNotification,
        removeNotification,
        clearAll
    };
};

export default NotificationBar;


