"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PlusCircle, ArrowLeft, Tag, DollarSign, FileText, Layers, List } from "lucide-react";
import { motion } from "framer-motion";
import { getAdminTokenSync } from "@/utils/auth";
import { getServices, getCategories, createService } from "@/utils/apiClient";

export default function AddServicePage() {
    const router = useRouter();
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    // Form state
    const [serviceName, setServiceName] = useState("");
    const [fullPrice, setFullPrice] = useState("");
    const [discountPrice, setDiscountPrice] = useState("");
    const [category, setCategory] = useState("");
    const [description, setDescription] = useState("");
    const [featured, setFeatured] = useState(false);
    const [benefits, setBenefits] = useState([""]);
    const [procedure, setProcedure] = useState([""]);
    const [duration, setDuration] = useState("");

    const [categories, setCategories] = useState([]);
    const [services, setServices] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [totalServices, setTotalServices] = useState(0);

    useEffect(() => {
        const fetchServices = async () => {
            try {
                const servicesData = await getServices();
                setTotalServices(servicesData.length);
            } catch (error) {
                setError(error);
            }
        }
        fetchServices();
    }, []);

    // Fetch categories
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const categoriesData = await getCategories();
                console.log("Categories loaded:", categoriesData);
                setCategories(categoriesData || []);
            } catch (err) {
                console.error("Failed to fetch categories:", err);
                setError("Failed to fetch categories.");
            }
        };
        fetchCategories();
    }, []);

    // Protect route
    useEffect(() => {
        const token = getAdminTokenSync();

        if (token && token.trim() !== "") {
            setIsLoggedIn(true);
        } else {
            router.replace("/admin/login");
        }
    }, [router]);

    const handleAddService = async (e) => {
        e.preventDefault();
        
        // Validation
        if (!serviceName || !fullPrice || !category) {
            setError("Please fill required fields.");
            return;
        }

        if (isNaN(parseFloat(fullPrice)) || parseFloat(fullPrice) <= 0) {
            setError("Please enter a valid price.");
            return;
        }

        if (discountPrice && (isNaN(parseFloat(discountPrice)) || parseFloat(discountPrice) <= 0)) {
            setError("Please enter a valid discount price.");
            return;
        }

        if (isNaN(parseInt(category))) {
            setError("Please select a valid category.");
            return;
        }

        setIsSubmitting(true);
        setError("");

        try {
            const token = getAdminTokenSync();
            if (!token) {
                router.replace("/admin/login");
                return;
            }

            const filteredBenefits = benefits.filter(b => b.trim() !== "");
            const filteredProcedure = procedure.filter(p => p.trim() !== "");
            
            const serviceData = {
                name: serviceName.trim(),
                full_price: parseFloat(fullPrice),
                discount_price: discountPrice && discountPrice.trim() !== "" ? parseFloat(discountPrice) : null,
                description: description.trim() || null,
                category_id: parseInt(category),
                featured: Boolean(featured),
                benefits: filteredBenefits.length > 0 ? filteredBenefits.join(", ") : null,
                procedure: filteredProcedure.length > 0 ? filteredProcedure.join(", ") : null,
                duration: duration.trim() || null,
            };
            
            const newService = await createService(serviceData);

            console.log("Success! Service created:", newService);

            // Reset form
            setServiceName("");
            setFullPrice("");
            setDiscountPrice("");
            setCategory("");
            setDescription("");
            setFeatured(false);
            setBenefits([""]);
            setProcedure([""]);
            setDuration("");

            // Redirect with notification parameters
            const createdServiceName = newService.name || serviceName;
            router.push(`/admin/list-services?action=add&type=success&name=${encodeURIComponent(createdServiceName)}`);
            
        } catch (err) {
            console.error("Full error object:", err);
            
            let errorMessage = "Failed to add service.";
            if (err.message) {
                errorMessage = err.message;
            }
            
            setError(errorMessage);
            alert(`Error: ${errorMessage}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isLoggedIn) return null;

    // Animations
    const container = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } };
    const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } } };

    // Dynamic fields handlers
    const handleArrayChange = (arr, setArr, index, value) => {
        const updated = [...arr];
        updated[index] = value;
        setArr(updated);
    };
    
    const addArrayField = (arr, setArr) => setArr([...arr, ""]);
    
    const removeArrayField = (arr, setArr, index) => setArr(arr.filter((_, i) => i !== index));

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-pink-50/60 via-white to-slate-50">
            <main className="flex-1 p-6 lg:p-8 max-w-7xl mx-auto">
                {/* Header */}
                <motion.div className="flex items-center justify-between mb-8" variants={fadeUp}>
                    <div className="flex items-center space-x-4">
                        <Link href="/admin/list-services" className="p-2 rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow duration-200 border border-pink-100">
                            <ArrowLeft className="h-5 w-5 text-slate-600" />
                        </Link>
                        <div>
                            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-pink-500">
                                Skincare treatments
                            </p>
                            <h1 className="text-3xl font-semibold text-slate-900 mt-1">Add new treatment</h1>
                            <p className="text-slate-500 mt-1 text-sm">
                                Configure a clinic-grade facial, peel, or advanced skincare treatment for your menu.
                            </p>
                        </div>
                    </div>
                    <div className="hidden md:flex items-center space-x-2 text-xs text-slate-500 bg-white/90 px-4 py-2 rounded-full shadow-sm border border-pink-100">
                        <PlusCircle className="h-4 w-4 text-pink-500" />
                        <span>
                            Total treatments: <strong className="text-slate-800">{totalServices}</strong>
                        </span>
                    </div>
                </motion.div>

                {/* Form + Preview */}
                <div className="grid lg:grid-cols-2 gap-8">
                    {/* Form */}
                    <motion.div variants={container} initial="hidden" animate="visible">
                        <motion.div className="bg-white/95 rounded-2xl shadow-md shadow-pink-50 border border-pink-50 overflow-hidden" variants={fadeUp}>
                            <div className="bg-gradient-to-r from-pink-50 via-rose-50 to-amber-50 p-5 flex items-center gap-2 font-semibold text-slate-900 border-b border-pink-100/70">
                                <PlusCircle className="h-5 w-5 text-pink-600" /> Treatment details
                            </div>

                            <form onSubmit={handleAddService} className="p-6 space-y-6">
                                {error && (
                                    <div className="bg-rose-50 border border-rose-200 rounded-lg p-4">
                                        <p className="text-rose-700 text-sm">{error}</p>
                                    </div>
                                )}

                                {/* Service Name */}
                                <div className="space-y-2">
                                    <label className="font-semibold text-slate-800 flex items-center text-sm">
                                        <Tag className="h-4 w-4 mr-2 text-pink-500" /> Treatment name *
                                    </label>
                                    <input 
                                        type="text" 
                                        placeholder="Enter service name" 
                                        value={serviceName} 
                                        onChange={(e) => setServiceName(e.target.value)}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-pink-400 focus:border-pink-300 transition-all duration-200 bg-white/90" 
                                        required 
                                    />
                                </div>

                                {/* Prices */}
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="font-semibold text-slate-800 flex items-center text-sm">
                                            <DollarSign className="h-4 w-4 mr-2 text-pink-500" /> Full price *
                                        </label>
                                        <input 
                                            type="number" 
                                            step="0.01"
                                            placeholder="0.00" 
                                            value={fullPrice} 
                                            onChange={(e) => setFullPrice(e.target.value)}
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-pink-400 focus:border-pink-300 transition-all duration-200 bg-white/90" 
                                            required 
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="font-semibold text-slate-800 flex items-center text-sm">
                                            <DollarSign className="h-4 w-4 mr-2 text-pink-500" /> Discount price 
                                            <span className="text-slate-400 text-xs ml-1">(optional)</span>
                                        </label>
                                        <input 
                                            type="number" 
                                            step="0.01"
                                            placeholder="0.00" 
                                            value={discountPrice} 
                                            onChange={(e) => setDiscountPrice(e.target.value)}
                                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-pink-400 focus:border-pink-300 transition-all duration-200 bg-white/90" 
                                        />
                                    </div>
                                </div>

                                {/* Category */}
                                <div className="space-y-2">
                                    <label className="font-semibold text-slate-800 flex items-center text-sm">
                                        <Layers className="h-4 w-4 mr-2 text-pink-500" /> Category *
                                    </label>
                                    <select 
                                        value={category} 
                                        onChange={(e) => setCategory(e.target.value)} 
                                        required
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-pink-400 focus:border-pink-300 transition-all duration-200 bg-white/90 appearance-none"
                                    >
                                        <option value="">Select a category</option>
                                        {categories.map(c => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Description */}
                                <div className="space-y-2">
                                    <label className="font-semibold text-slate-800 flex items-center text-sm">
                                        <FileText className="h-4 w-4 mr-2 text-pink-500" /> Description
                                    </label>
                                    <textarea 
                                        value={description} 
                                        onChange={(e) => setDescription(e.target.value)} 
                                        rows={4} 
                                        placeholder="Describe what this skincare treatment does, ideal skin types, and key sensations."
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-pink-400 focus:border-pink-300 transition-all duration-200 bg-white/90 resize-none" 
                                    />
                                </div>

                                {/* Duration */}
                                <div className="space-y-2">
                                    <label className="font-semibold text-slate-800 flex items-center text-sm">
                                        <List className="h-4 w-4 mr-2 text-pink-500" /> Duration
                                    </label>
                                    <input 
                                        type="text" 
                                        placeholder="e.g. 60 minutes" 
                                        value={duration} 
                                        onChange={(e) => setDuration(e.target.value)}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-pink-400 focus:border-pink-300 transition-all duration-200 bg-white/90" 
                                    />
                                </div>

                                {/* Benefits */}
                                <div className="space-y-2">
                                    <label className="font-semibold text-slate-800 text-sm">Skincare benefits</label>
                                    {benefits.map((b, i) => (
                                        <div key={i} className="flex items-center space-x-2">
                                            <input 
                                                type="text" 
                                                placeholder={`Benefit ${i + 1}`} 
                                                value={b} 
                                                onChange={(e) => handleArrayChange(benefits, setBenefits, i, e.target.value)}
                                                className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-pink-400 focus:border-pink-300 transition-all duration-200 bg-white/90" 
                                            />
                                            {benefits.length > 1 && (
                                                <button 
                                                    type="button" 
                                                    onClick={() => removeArrayField(benefits, setBenefits, i)} 
                                                    className="px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors text-xs"
                                                >
                                                    Remove
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    <button 
                                        type="button" 
                                        onClick={() => addArrayField(benefits, setBenefits)} 
                                        className="text-pink-600 text-xs mt-1 hover:text-pink-700 transition-colors font-medium"
                                    >
                                        + Add benefit
                                    </button>
                                </div>

                                {/* Procedure */}
                                <div className="space-y-2">
                                    <label className="font-semibold text-slate-800 text-sm">Treatment steps</label>
                                    {procedure.map((p, i) => (
                                        <div key={i} className="flex items-center space-x-2">
                                            <input 
                                                type="text" 
                                                placeholder={`Step ${i + 1}`} 
                                                value={p} 
                                                onChange={(e) => handleArrayChange(procedure, setProcedure, i, e.target.value)}
                                                className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-pink-400 focus:border-pink-300 transition-all duration-200 bg-white/90" 
                                            />
                                            {procedure.length > 1 && (
                                                <button 
                                                    type="button" 
                                                    onClick={() => removeArrayField(procedure, setProcedure, i)} 
                                                    className="px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors text-xs"
                                                >
                                                    Remove
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    <button 
                                        type="button" 
                                        onClick={() => addArrayField(procedure, setProcedure)} 
                                        className="text-pink-600 text-xs mt-1 hover:text-pink-700 transition-colors font-medium"
                                    >
                                        + Add step
                                    </button>
                                </div>

                                {/* Featured */}
                                <div className="flex items-center space-x-3">
                                    <input 
                                        id="featured" 
                                        type="checkbox" 
                                        checked={featured} 
                                        onChange={(e) => setFeatured(e.target.checked)}
                                        className="w-5 h-5 rounded border-slate-300 text-pink-600 focus:ring-pink-500" 
                                    />
                                    <label htmlFor="featured" className="text-slate-700 font-medium text-sm">
                                        Mark as signature treatment
                                    </label>
                                </div>

                                {/* Submit */}
                                <motion.button 
                                    type="submit" 
                                    disabled={isSubmitting} 
                                    className="w-full bg-slate-900 text-white py-3 rounded-xl font-semibold shadow-sm hover:shadow-md transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-pink-600"
                                >
                                    {isSubmitting ? "Adding treatment…" : "Add treatment"}
                                </motion.button>
                            </form>
                        </motion.div>
                    </motion.div>

                    {/* Preview */}
                    <motion.div variants={container} initial="hidden" animate="visible">
                        <motion.div className="bg-white/95 rounded-2xl shadow-md border border-pink-50 p-6 space-y-4" variants={fadeUp}>
                            <h2 className="text-lg font-semibold text-slate-900">Treatment preview</h2>
                            <div className="border border-pink-100 rounded-2xl p-4 bg-pink-50/40">
                                <h3 className="text-xl font-semibold text-slate-900 mb-1">
                                    {serviceName || "Treatment name"}
                                </h3>
                                <p className="text-xs text-slate-500 mb-2">
                                    {categories.find(c => c.id === parseInt(category))?.name || "Category"}
                                </p>
                                {description ? (
                                    <p className="text-slate-700 text-sm mb-2 line-clamp-3">{description}</p>
                                ) : (
                                    <p className="text-slate-400 italic text-sm">
                                        No description added yet…
                                    </p>
                                )}
                                {duration && (
                                    <p className="text-slate-700 text-sm mb-2">
                                        Duration: <span className="font-medium">{duration}</span>
                                    </p>
                                )}

                                {benefits.filter(Boolean).length > 0 && (
                                    <div className="mb-2">
                                        <p className="font-medium text-slate-800 text-xs">Benefits:</p>
                                        <ul className="list-disc list-inside text-slate-700 text-xs">
                                            {benefits.filter(Boolean).map((b, i) => (
                                                <li key={i}>{b}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {procedure.filter(Boolean).length > 0 && (
                                    <div className="mb-2">
                                        <p className="font-medium text-slate-800 text-xs">Treatment steps:</p>
                                        <ol className="list-decimal list-inside text-slate-700 text-xs">
                                            {procedure.filter(Boolean).map((p, i) => (
                                                <li key={i}>{p}</li>
                                            ))}
                                        </ol>
                                    </div>
                                )}

                                <div className="flex items-center space-x-4">
                                    <span className="font-semibold text-slate-900">
                                        ${fullPrice || "0.00"}
                                    </span>
                                    {discountPrice && (
                                        <span className="text-pink-600 font-semibold">
                                            ${discountPrice}
                                        </span>
                                    )}
                                </div>
                                {discountPrice && fullPrice && (
                                    <span className="text-[11px] font-medium text-emerald-600">
                                        {Math.round((1 - discountPrice / fullPrice) * 100)}% off
                                    </span>
                                )}
                                {featured && (
                                    <div className="mt-2 text-[11px] font-semibold text-pink-600">
                                        ⭐ Signature treatment
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                </div>
            </main>
        </div>
    );
}
