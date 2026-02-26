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
    Calendar,
    Share,
    Heart,
    Phone,
    MapPin,
    Users,
    Shield,
    Trophy,
    Medal,
    CaretRight,
    BookmarkSimple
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

    const handleBooking = () => {
        // Implement booking logic here
        alert("Booking functionality will be implemented soon!");
    };

    const tabs = [
        { id: 'overview', label: 'Overview', icon: Star },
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
            <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center">
                <div className="text-center space-y-4">
                    <div className="w-12 h-12 mx-auto border-3 border-gray-200 border-t-blue-500 rounded-full animate-spin"></div>
                    <p className="text-gray-600 font-medium">Loading service details...</p>
                </div>
            </div>
        );

    if (!serviceFound) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center p-8">
                <div className="text-center max-w-md space-y-6">
                    <div className="w-20 h-20 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                        <Sparkle size={32} className="text-gray-400" />
                    </div>
                    <div className="space-y-2">
                        <h1 className="text-2xl font-bold text-gray-900">Service Not Found</h1>
                        <p className="text-gray-600">
                            The service you're looking for doesn't exist or has been removed.
                        </p>
                    </div>
                    <button
                        onClick={handleBack}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                        <ArrowLeft size={20} /> Back to Services
                    </button>
                </div>
            </div>
        );
    }

    const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6 } } };
    const slideIn = { hidden: { opacity: 0, x: -20 }, visible: { opacity: 1, x: 0, transition: { duration: 0.6 } } };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
            {/* Header */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <button
                            onClick={handleBack}
                            className="inline-flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <ArrowLeft size={20} /> Back
                        </button>
                        
                        
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-8">
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
                >
                    {/* Service Header */}
                    <motion.div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 mb-8" variants={fadeUp}>
                        <div className="flex flex-col lg:flex-row gap-8">
                            {/* Service Image */}
                            <div className="lg:w-1/3">
                                <div className="aspect-square sm:aspect-[2/1] sm:h-24 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-xl flex items-center justify-center">
                                    <div className="text-center">
                                        <div className="w-16 h-16 sm:w-6 sm:h-6 mx-auto mb-4 bg-blue-500 rounded-full flex items-center justify-center">
                                            <Sparkle size={32} className="text-white sm:w-3 sm:h-3" />
                                        </div>
                                        <p className="text-gray-600 font-medium text-sm sm:text-xs">Service Preview</p>
                                    </div>
                                </div>
                            </div>

                            {/* Service Info */}
                            <div className="lg:w-2/3 space-y-6">
                                <div>
                                    <div className="flex items-center gap-2 mb-3">
                                        <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm font-medium rounded-full">
                                            {serviceFound.category?.name || "Service"}
                                        </span>
                                        
                                    </div>
                                    
                                    <h1 className={`text-3xl lg:text-4xl font-bold text-gray-900 mb-4 ${serviceNameFont.fontClass}`}>
                                        {serviceFound.name}
                                    </h1>
                                    
                                    <p className={`text-lg text-gray-600 leading-relaxed ${serviceDescFont.fontClass}`}>
                                        {serviceFound.description}
                                    </p>
                                </div>

                                {/* Pricing */}
                                <div className="flex items-center gap-4">
                                    {serviceFound.discount_price ? (
                                        <>
                                            <span className="text-2xl text-gray-400 line-through">
                                                ${serviceFound.full_price}
                                            </span>
                                            <span className="text-3xl font-bold text-green-600">
                                                ${serviceFound.discount_price}
                                            </span>
                                            <span className="px-2 py-1 bg-red-100 text-red-600 text-sm font-semibold rounded">
                                                Save ${serviceFound.full_price - serviceFound.discount_price}
                                            </span>
                                        </>
                                    ) : (
                                        <span className="text-3xl font-bold text-gray-900">
                                            ${serviceFound.full_price}
                                        </span>
                                    )}
                                </div>

                                {/* Service Info */}
                                <div className="flex items-center gap-6 text-sm text-gray-600">
                                    <div className="flex items-center gap-2">
                                        <Clock size={16} />
                                        <span className={serviceDurationFont.fontClass}>{serviceFound.duration || "60 minutes"}</span>
                                    </div>
                                    
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Service Details Tabs */}
                    {serviceFound.benefits && serviceFound.procedure && (
                        <motion.div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden" variants={fadeUp}>
                            {/* Tab Navigation */}
                            <div className="border-b border-gray-200">
                                <nav className="flex overflow-x-auto scrollbar-hide">
                                    {tabs.map((tab) => {
                                        const Icon = tab.icon;
                                        return (
                                            <button
                                                key={tab.id}
                                                onClick={() => setActiveTab(tab.id)}
                                                className={`flex-shrink-0 flex items-center justify-center gap-2 px-6 py-4 font-medium transition-colors whitespace-nowrap ${
                                                    activeTab === tab.id
                                                        ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                                                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                                }`}
                                            >
                                                <Icon size={20} />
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
                                        <div className="grid md:grid-cols-2 gap-6">
                                            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                                                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                                    <Clock size={24} className="text-blue-600" />
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-gray-900">Duration</h3>
                                                    <p className={`text-gray-600 ${serviceDurationFont.fontClass}`}>{serviceFound.duration || "60 minutes"}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                                                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                                                    <CurrencyDollar size={24} className="text-green-600" />
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-gray-900">Price</h3>
                                                    <p className="text-gray-600">
                                                        {serviceFound.discount_price ? (
                                                            <>
                                                                <span className="text-green-600 font-semibold">${serviceFound.discount_price}</span>
                                                                <span className="text-gray-400 line-through ml-2">${serviceFound.full_price}</span>
                                                            </>
                                                        ) : (
                                                            <span className="font-semibold">${serviceFound.full_price}</span>
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'benefits' && (
                                    <div className="space-y-4">
                                        <h3 className="text-xl font-semibold text-gray-900 mb-4 font-khmer">អត្ថប្រយោជន៍ | Benefits</h3>
                                        <div className="grid gap-3">
                                            {(Array.isArray(serviceFound.benefits) 
                                                ? serviceFound.benefits 
                                                : serviceFound.benefits ? serviceFound.benefits.split(", ") : []
                                            ).map((benefit, idx) => (
                                                <div key={idx} className="flex items-start gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
                                                    <CheckCircle size={20} className="text-green-600 mt-0.5 flex-shrink-0" weight="fill" />
                                                    <p className={`text-gray-800 ${getFontClass(benefit)}`}>{benefit}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'procedure' && (
                                    <div className="space-y-4">
                                        <h3 className="text-xl font-semibold text-gray-900 mb-4 font-khmer">របៀបធ្វើ | Procedure</h3>
                                        <div className="space-y-3">
                                            {(Array.isArray(serviceFound.procedure) 
                                                ? serviceFound.procedure 
                                                : serviceFound.procedure ? serviceFound.procedure.split(", ") : []
                                            ).map((step, idx) => (
                                                <div key={idx} className="flex items-start gap-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                                                    <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold text-sm flex-shrink-0">
                                                        {idx + 1}
                                                    </div>
                                                    <p className={`text-gray-800 ${getFontClass(step)}`}>{step}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}

                    {/* Related Services */}
                    {relatedServices.length > 0 && (
                        <motion.div className="mt-8" variants={fadeUp}>
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold text-gray-900">Related Services</h2>
                                <span className="text-sm text-gray-500">{relatedServices.length} services</span>
                            </div>
                            
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {currentRelatedServices.map((item) => (
                                    <motion.div
                                        key={item.id}
                                        whileHover={{ y: -4 }}
                                        className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-300 cursor-pointer group"
                                        onClick={() => handleRelatedClick(item)}
                                    >
                                        <div className="flex items-start gap-4">
                                            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                                <Sparkle size={20} className="text-blue-600" />
                                            </div>
                                            
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                                                    {item.name}
                                                </h3>
                                                
                                                <div className="flex items-center gap-2 mb-3">
                                                    {item.discount_price ? (
                                                        <>
                                                            <span className="text-sm text-gray-400 line-through">
                                                                ${item.full_price}
                                                            </span>
                                                            <span className="font-semibold text-green-600">
                                                                ${item.discount_price}
                                                            </span>
                                                        </>
                                                    ) : (
                                                        <span className="font-semibold text-gray-900">${item.full_price}</span>
                                                    )}
                                                </div>
                                                
                                                <p className={`text-sm text-gray-600 line-clamp-2 mb-4 ${getFontClass(item.description)}`}>
                                                    {item.description}
                                                </p>
                                                
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs text-gray-500">View Details</span>
                                                    <CaretRight size={16} className="text-gray-400 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>

                            {/* Pagination for Related Services */}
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
