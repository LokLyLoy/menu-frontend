"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import Image from "next/image";
import { MapPin, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import { FaFacebook, FaInstagram, FaTiktok } from "react-icons/fa";
import { motion } from "framer-motion";
import { getCategories } from "@/utils/apiClient";

const TopBar = () => {
    const [scrolled, setScrolled] = useState(false);
    const [categories, setCategories] = useState([]);
    const [scrollPosition, setScrollPosition] = useState(0);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(true);

    // Fetch categories
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const categoriesData = await getCategories();
                setCategories(categoriesData || []);
            } catch (err) {
                console.error("Failed to fetch categories:", err);
            }
        };
        fetchCategories();
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const scrollToSection = (sectionId) => {
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        }
    };

    const scrollCategories = (direction) => {
        const container = document.getElementById('categories-container');
        if (container) {
            const scrollAmount = 200;
            const newPosition = direction === 'left' 
                ? Math.max(0, container.scrollLeft - scrollAmount)
                : Math.min(container.scrollWidth - container.clientWidth, container.scrollLeft + scrollAmount);
            
            container.scrollTo({
                left: newPosition,
                behavior: 'smooth'
            });
        }
    };

    const updateScrollButtons = () => {
        const container = document.getElementById('categories-container');
        if (container) {
            setCanScrollLeft(container.scrollLeft > 0);
            setCanScrollRight(container.scrollLeft < container.scrollWidth - container.clientWidth - 1);
        }
    };

    // Update scroll buttons when categories change
    useEffect(() => {
        updateScrollButtons();
        const container = document.getElementById('categories-container');
        if (container) {
            container.addEventListener('scroll', updateScrollButtons);
            return () => container.removeEventListener('scroll', updateScrollButtons);
        }
    }, [categories]);

    return (
        <motion.header
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className={`sticky top-0 z-50 transition-all duration-300 ${
                scrolled
                    ? "bg-gradient-to-r from-rose-50 to-white/95 backdrop-blur-lg shadow-lg"
                    : "bg-white shadow-sm"
            }`}
        >
            <div className="container mx-auto px-4 lg:px-8">
                {/* Top Info Bar */}
                <div className="hidden md:flex items-center justify-between text-sm text-gray-700 pb-3 border-b border-gray-200/50">
                    <div className="flex items-center space-x-6">
                        <div className="flex items-center space-x-2">
                            <MapPin size={18} className="text-rose-500" />
                            <span className="font-medium">88 Veng Sreng Blvd, Phnom Penh</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Clock size={18} className="text-rose-500" />
                            <span className="font-medium">Open Today: 9:00 AM - 7:00 PM</span>
                        </div>
                    </div>

                    {/* Social Media */}
                    <div className="flex items-center space-x-4 text-gray-600">
                        <Link href="https://www.facebook.com/profile.php?id=100071051946830" target="_blank" className="hover:text-rose-500 transition-colors"><FaFacebook size={20} /></Link>
                        <Link href="https://www.instagram.com/pnv_dr.tevy/" target="_blank" className="hover:text-rose-500 transition-colors"><FaInstagram size={20} /></Link>
                        <Link href="https://www.tiktok.com/" target="_blank" className="hover:text-rose-500 transition-colors"><FaTiktok size={20} /></Link>
                    </div>
                </div>

                {/* Logo Container */}
                <div className="flex justify-center py-6">
                    <Link href="/" className="flex items-center group">
                        <motion.div 
                            initial={{ scale: 0.9 }} 
                            animate={{ scale: 1 }} 
                            transition={{ duration: 0.4 }} 
                            className="relative"
                        >
                            <Image 
                                src="/img/logo.png" 
                                alt="Skin Clinic" 
                                width={5000} 
                                height={5000} 
                                className="h-16 md:h-20 w-auto transition-transform group-hover:scale-105" 
                            />
                        </motion.div>
                    </Link>
                </div>

                {/* Navigation Menu Container */}
                <div className="border-t border-gray-200/50 bg-gray-50/30 py-2">
                    <div className="flex items-center">
                        {/* Left Scroll Button */}
                        {canScrollLeft && (
                            <button
                                onClick={() => scrollCategories('left')}
                                className="flex-shrink-0 bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg hover:bg-white transition-all duration-200 hover:shadow-xl border border-gray-200 mr-2"
                            >
                                <ChevronLeft size={20} className="text-gray-600" />
                            </button>
                        )}
                        
                        {/* Categories Container */}
                        <div
                            id="categories-container"
                            className="flex items-center space-x-3 md:space-x-6 overflow-x-auto scrollbar-hide py-2 flex-1"
                            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                        >
                            {categories.map((cat, i) => (
                                <motion.button
                                    key={cat.id}
                                    onClick={() => scrollToSection(cat.name.replace(/\s+/g, "-").toLowerCase())}
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 * i, duration: 0.3 }}
                                    className="relative text-sm md:text-base font-semibold text-gray-700 hover:text-rose-600 transition-all duration-200 group whitespace-nowrap flex-shrink-0 px-4 md:px-5 py-2.5 rounded-lg hover:bg-white hover:shadow-md border border-gray-200/50 hover:border-rose-300"
                                >
                                    {cat.name}
                                    <span className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-rose-500 transition-all duration-300 group-hover:w-3/4" />
                                </motion.button>
                            ))}
                        </div>
                        
                        {/* Right Scroll Button */}
                        {canScrollRight && (
                            <button
                                onClick={() => scrollCategories('right')}
                                className="flex-shrink-0 bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg hover:bg-white transition-all duration-200 hover:shadow-xl border border-gray-200 ml-2"
                            >
                                <ChevronRight size={20} className="text-gray-600" />
                            </button>
                        )}
                    </div>
                </div>

            </div>
        </motion.header>
    );
};

export default TopBar;
