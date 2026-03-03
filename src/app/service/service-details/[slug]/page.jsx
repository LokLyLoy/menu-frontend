"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, use } from "react";
import { motion } from "framer-motion";
import { getServices } from "@/utils/apiClient";
import { useAutoFont } from "@/hooks/useAutoFont";
import { generateSlug } from "@/utils/fontUtils";
import Pagination from "@/components/Pagination/Pagination";
import { 
    ArrowLeft, 
    Sparkle, 
    Star, 
    Clock, 
    CurrencyDollar, 
    CheckCircle,
    CaretRight,
    Heart,
    Share
} from "@phosphor-icons/react";

export default function ServiceDetails({ searchParams }) {
    const router = useRouter();
    const { slug } = useParams();
    const [serviceFound, setServiceFound] = useState(null);
    const [relatedServices, setRelatedServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isBookmarked, setIsBookmarked] = useState(false);
    const [activeTab, setActiveTab] = useState('overview');
    
    // Pagination state for related services
    const [currentRelatedPage, setCurrentRelatedPage] = useState(1);
    const [relatedServicesPerPage] = useState(6);

    // Auto font detection for service content
    const serviceNameFont = useAutoFont(serviceFound?.name || '');
    const serviceDescFont = useAutoFont(serviceFound?.description || '');
    const serviceDurationFont = useAutoFont(serviceFound?.duration || '');

    // Grab category slug if passed via query param - unwrap searchParams with React.use()
    const unwrappedSearchParams = use(searchParams);
    const categorySlug = unwrappedSearchParams?.category || null;

    useEffect(() => {
        const fetchService = async () => {
            try {
                const data = await getServices();

                let found = null;
                let related = [];

                data.forEach((s) => {
                    if (generateSlug(s.name) === slug) {
                        found = s;
                        related = data.filter(
                            (r) => r.category_id === s.category_id && r.id !== s.id
                        );
                    }
                });

                setServiceFound(found);
                setRelatedServices(related);
            } catch (err) {
                console.error("Failed to fetch services:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchService();
    }, [slug]);

    // Reset pagination when service changes
    useEffect(() => {
        setCurrentRelatedPage(1);
    }, [serviceFound]);

    const handleBack = () => {
        // If categorySlug exists, go to that category page
        if (categorySlug) {
            router.push(`/category/category-details/${categorySlug}`);
        } else if (window.history.length > 2) {
            router.back();
        } else {
            router.push("/"); // fallback
        }
    };

    const handleRelatedClick = (service) => {
        const catSlug = serviceFound?.category?.slug || generateSlug(serviceFound?.category?.name);
        router.push(`/service/service-details/${generateSlug(service.name)}?category=${catSlug}`);
    };

    // Pagination calculations for related services
    const totalRelatedPages = Math.ceil(relatedServices.length / relatedServicesPerPage);
    const startRelatedIndex = (currentRelatedPage - 1) * relatedServicesPerPage;
    const endRelatedIndex = startRelatedIndex + relatedServicesPerPage;
    const currentRelatedServices = relatedServices.slice(startRelatedIndex, endRelatedIndex);

    const handleBookmark = () => {
        setIsBookmarked(!isBookmarked);
    };

    const handleShare = () => {
        // Implement share logic
        if (navigator.share) {
            navigator.share({
                title: serviceFound?.name,
                text: serviceFound?.description,
                url: window.location.href,
            });
        }
    };

    const tabs = [
        { id: 'overview', label: 'Overview', icon: Sparkle },
        { id: 'benefits', label: 'Benefits', icon: CheckCircle },
        { id: 'procedure', label: 'Procedure', icon: Clock }
    ];

    // Helper function to get font class for any text
    const getFontClass = (text) => {
        if (!text) return 'font-english';
        const hasKhmer = /[\u1780-\u17FF]/.test(text);
        const hasEnglish = /[A-Za-z]/.test(text);
        
        if (hasKhmer && hasEnglish) return 'font-auto';
        if (hasKhmer) return 'font-khmer';
        if (hasEnglish) return 'font-english';
        return 'font-english';
    };

    if (loading)
        return (
            <div className="min-h-screen bg-gradient-to-b from-gray-50 via-white to-white flex items-center justify-center">
                <div className="text-center space-y-3">
                    <div className="w-10 h-10 mx-auto border-2 border-gray-200 border-t-gray-900 rounded-full animate-spin" />
                    <p className="text-sm font-medium text-gray-600 tracking-wide">
                        Loading service details...
                    </p>
                </div>
            </div>
        );

    if (!serviceFound) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 flex items-center justify-center p-8">
                <div className="text-center max-w-md space-y-6">
                    <div className="w-20 h-20 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                        <Sparkle size={32} className="text-gray-400" />
                    </div>
                    <div className="space-y-2">
                        <h1 className="text-2xl font-bold text-gray-900">Service not found</h1>
                        <p className="text-gray-600 text-sm">
                            The service you're looking for doesn't exist or is no longer available.
                        </p>
                    </div>
                    <button
                        onClick={handleBack}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-full hover:bg-gray-800 transition-colors font-medium shadow-sm"
                    >
                        <ArrowLeft size={20} /> Back to services
                    </button>
                </div>
            </div>
        );
    }

    const fadeUp = { 
        hidden: { opacity: 0, y: 20 }, 
        visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } 
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 via-white to-white">
            {/* Simple top bar */}
            <div className="bg-white/80 border-b border-gray-100 backdrop-blur-sm sticky top-0 z-10">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
                    <button
                        onClick={handleBack}
                        className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                        <ArrowLeft size={18} /> Back
                    </button>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleShare}
                            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                        >
                            <Share size={18} />
                        </button>
                        <button
                            onClick={handleBookmark}
                            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                        >
                            <Heart size={18} weight={isBookmarked ? "fill" : "regular"} className={isBookmarked ? "text-red-500" : ""} />
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
                >
                    {/* Service Header - Clean and simple */}
                    <motion.div className="mb-8" variants={fadeUp}>
                        {/* Category tag */}
                        {serviceFound.category?.name && (
                            <span className="inline-block px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full mb-4">
                                {serviceFound.category.name}
                            </span>
                        )}
                        
                        {/* Title and description */}
                        <div className="space-y-4">
                            <h1 className={`text-3xl lg:text-4xl font-semibold text-gray-900 tracking-tight ${serviceNameFont.fontClass}`}>
                                {serviceFound.name}
                            </h1>
                            
                            <p className={`text-base text-gray-600 leading-relaxed max-w-3xl ${serviceDescFont.fontClass}`}>
                                {serviceFound.description}
                            </p>
                        </div>

                        {/* Pricing and Duration - Simple row */}
                        <div className="flex flex-wrap items-center gap-6 mt-6 pt-6 border-t border-gray-100">
                            <div className="flex items-center gap-3">
                                {serviceFound.discount_price ? (
                                    <>
                                        <span className="text-2xl font-semibold text-gray-900">
                                            ${serviceFound.discount_price}
                                        </span>
                                        <span className="text-lg text-gray-400 line-through">
                                            ${serviceFound.full_price}
                                        </span>
                                        <span className="px-2 py-1 bg-green-50 text-green-700 text-xs font-medium rounded-md">
                                            Save ${serviceFound.full_price - serviceFound.discount_price}
                                        </span>
                                    </>
                                ) : (
                                    <span className="text-2xl font-semibold text-gray-900">
                                        ${serviceFound.full_price}
                                    </span>
                                )}
                            </div>
                            
                            <div className="flex items-center gap-2 text-gray-500">
                                <Clock size={18} />
                                <span className={serviceDurationFont.fontClass}>{serviceFound.duration || "60 min"}</span>
                            </div>
                        </div>
                    </motion.div>

                    {/* Service Details Tabs - Scrollable navigation */}
                    {(serviceFound.benefits || serviceFound.procedure) && (
                        <motion.div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-12" variants={fadeUp}>
                            {/* Scrollable Tab Navigation */}
                            <div className="border-b border-gray-100 overflow-x-auto scrollbar-hide">
                                <nav className="flex min-w-max">
                                    {tabs.map((tab) => {
                                        const Icon = tab.icon;
                                        return (
                                            <button
                                                key={tab.id}
                                                onClick={() => setActiveTab(tab.id)}
                                                className={`flex items-center justify-center gap-2 px-6 py-4 text-sm font-medium transition-colors whitespace-nowrap ${
                                                    activeTab === tab.id
                                                        ? 'text-gray-900 border-b-2 border-gray-900 bg-gray-50'
                                                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                                }`}
                                            >
                                                <Icon size={18} />
                                                {tab.label}
                                            </button>
                                        );
                                    })}
                                </nav>
                            </div>

                            {/* Tab Content */}
                            <div className="p-8">
                                {activeTab === 'overview' && (
                                    <div className="space-y-6">
                                        <div className="grid md:grid-cols-2 gap-4">
                                            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                                                <Clock size={20} className="text-gray-600" />
                                                <div>
                                                    <p className="text-sm text-gray-500">Duration</p>
                                                    <p className={`font-medium text-gray-900 ${serviceDurationFont.fontClass}`}>
                                                        {serviceFound.duration || "60 minutes"}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                                                <CurrencyDollar size={20} className="text-gray-600" />
                                                <div>
                                                    <p className="text-sm text-gray-500">Price</p>
                                                    <p className="font-medium text-gray-900">
                                                        {serviceFound.discount_price ? (
                                                            <>
                                                                ${serviceFound.discount_price}
                                                                <span className="text-sm text-gray-400 line-through ml-2">${serviceFound.full_price}</span>
                                                            </>
                                                        ) : (
                                                            `$${serviceFound.full_price}`
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        {/* Additional overview content could go here */}
                                        {serviceFound.short_description && (
                                            <div className="p-4 bg-gray-50 rounded-lg">
                                                <p className={`text-gray-700 ${getFontClass(serviceFound.short_description)}`}>
                                                    {serviceFound.short_description}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeTab === 'benefits' && serviceFound.benefits && (
                                    <div className="space-y-4">
                                        <h3 className="text-lg font-medium text-gray-900 mb-4">Benefits</h3>
                                        <div className="grid gap-3">
                                            {(Array.isArray(serviceFound.benefits) 
                                                ? serviceFound.benefits 
                                                : serviceFound.benefits.split(", ")
                                            ).map((benefit, idx) => (
                                                <div key={idx} className="flex items-start gap-3 p-4 bg-green-50 rounded-lg">
                                                    <CheckCircle size={18} className="text-green-600 mt-0.5 flex-shrink-0" weight="fill" />
                                                    <p className={`text-gray-700 ${getFontClass(benefit)}`}>{benefit}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'procedure' && serviceFound.procedure && (
                                    <div className="space-y-4">
                                        <h3 className="text-lg font-medium text-gray-900 mb-4">Procedure</h3>
                                        <div className="space-y-3">
                                            {(Array.isArray(serviceFound.procedure) 
                                                ? serviceFound.procedure 
                                                : serviceFound.procedure.split(", ")
                                            ).map((step, idx) => (
                                                <div key={idx} className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                                                    <div className="w-7 h-7 bg-gray-200 text-gray-700 rounded-full flex items-center justify-center font-medium text-sm flex-shrink-0">
                                                        {idx + 1}
                                                    </div>
                                                    <p className={`text-gray-700 ${getFontClass(step)}`}>{step}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}

                    {/* Related Services - Clean cards */}
                    {relatedServices.length > 0 && (
                        <motion.div variants={fadeUp}>
                            <h2 className="text-xl font-semibold text-gray-900 mb-6">Related Services</h2>
                            
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {currentRelatedServices.map((item) => (
                                    <motion.div
                                        key={item.id}
                                        whileHover={{ y: -4 }}
                                        className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all duration-300 cursor-pointer group"
                                        onClick={() => handleRelatedClick(item)}
                                    >
                                        <div className="space-y-3">
                                            <h3 className="font-medium text-gray-900 group-hover:text-gray-700 transition-colors line-clamp-1">
                                                {item.name}
                                            </h3>
                                            
                                            <div className="flex items-center gap-2">
                                                {item.discount_price ? (
                                                    <>
                                                        <span className="text-sm text-gray-400 line-through">
                                                            ${item.full_price}
                                                        </span>
                                                        <span className="font-medium text-green-600">
                                                            ${item.discount_price}
                                                        </span>
                                                    </>
                                                ) : (
                                                    <span className="font-medium text-gray-900">${item.full_price}</span>
                                                )}
                                            </div>
                                            
                                            <p className={`text-sm text-gray-600 line-clamp-2 ${getFontClass(item.description)}`}>
                                                {item.description}
                                            </p>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>

                            {/* Pagination */}
                            {totalRelatedPages > 1 && (
                                <div className="mt-8">
                                    <Pagination
                                        currentPage={currentRelatedPage}
                                        totalPages={totalRelatedPages}
                                        onPageChange={setCurrentRelatedPage}
                                        itemsPerPage={relatedServicesPerPage}
                                        totalItems={relatedServices.length}
                                    />
                                </div>
                            )}
                        </motion.div>
                    )}
                </motion.div>
            </div>
        </div>
    );
}