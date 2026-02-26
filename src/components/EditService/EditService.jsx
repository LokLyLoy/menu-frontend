"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { Save, ArrowLeft, Layers, FileText, DollarSign, Trash2, List } from "lucide-react";
import { motion } from "framer-motion";
import { getAdminTokenSync } from "@/utils/auth";
import { getService, getCategories, updateService, deleteService } from "@/utils/apiClient";
import { useAutoFont } from "@/hooks/useAutoFont";

export default function EditServicePage() {
    const router = useRouter();
    const { id } = useParams();
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    // Service states
    const [serviceName, setServiceName] = useState("");
    const [fullPrice, setFullPrice] = useState("");
    const [discountPrice, setDiscountPrice] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [featured, setFeatured] = useState(false);
    const [description, setDescription] = useState("");
    const [duration, setDuration] = useState("");
    const [benefits, setBenefits] = useState([""]);
    const [procedure, setProcedure] = useState([""]);

    const [categories, setCategories] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Auto font hooks
    const { fontClass: serviceNameFont } = useAutoFont(serviceName);
    const { fontClass: descriptionFont } = useAutoFont(description);
    const { fontClass: durationFont } = useAutoFont(duration);

    // Check admin login
    useEffect(() => {
        const token = getAdminTokenSync();
        if (token && token.trim() !== "") {
            setIsLoggedIn(true);
        } else {
            router.replace("/admin/login");
        }
    }, []);

    // Fetch service & categories
    useEffect(() => {
        if (!id) return;

        const fetchData = async () => {
            try {
                console.log("Fetching service ID:", id);
                const [serviceData, categoriesData] = await Promise.all([
                    getService(id),
                    getCategories()
                ]);

                const s = serviceData;
                console.log("Service data received:", s);
                
                setServiceName(s.name || "");
                setFullPrice(s.full_price?.toString() || "");
                setDiscountPrice(s.discount_price?.toString() || "");
                setCategoryId(s.category_id?.toString() || "");
                setFeatured(Boolean(s.featured));
                setDescription(s.description || "");
                setDuration(s.duration || "");
                
                // Convert arrays/strings to arrays for editing
                if (s.benefits) {
                    const benefitsArray = Array.isArray(s.benefits) ? s.benefits : s.benefits.split(", ");
                    setBenefits(benefitsArray.length > 0 ? benefitsArray : [""]);
                } else {
                    setBenefits([""]);
                }
                
                if (s.procedure) {
                    const procedureArray = Array.isArray(s.procedure) ? s.procedure : s.procedure.split(", ");
                    setProcedure(procedureArray.length > 0 ? procedureArray : [""]);
                } else {
                    setProcedure([""]);
                }

                setCategories(categoriesData || []);
                console.log("Categories loaded:", categoriesData);
            } catch (err) {
                console.error("Failed to fetch data:", err);
                setError("Failed to load service or categories.");
                alert("Failed to load service or categories.");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    // Handle dynamic benefits
    const handleBenefitChange = (index, value) => {
        const newBenefits = [...benefits];
        newBenefits[index] = value;
        setBenefits(newBenefits);
    };
    const addBenefitField = () => setBenefits([...benefits, ""]);
    const removeBenefitField = (index) => setBenefits(benefits.filter((_, i) => i !== index));

    // Handle dynamic procedure
    const handleProcedureChange = (index, value) => {
        const newProcedure = [...procedure];
        newProcedure[index] = value;
        setProcedure(newProcedure);
    };
    const addProcedureField = () => setProcedure([...procedure, ""]);
    const removeProcedureField = (index) => setProcedure(procedure.filter((_, i) => i !== index));

    // Update service
    const handleEditService = async (e) => {
        e.preventDefault();
        
        // Validation
        if (!serviceName || !fullPrice || !categoryId) {
            setError("Please fill in all required fields.");
            return;
        }

        if (isNaN(parseFloat(fullPrice)) || parseFloat(fullPrice) <= 0) {
            setError("Please enter a valid price.");
            return;
        }

        if (discountPrice && discountPrice !== "" && (isNaN(parseFloat(discountPrice)) || parseFloat(discountPrice) <= 0)) {
            setError("Please enter a valid discount price.");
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
                discount_price: discountPrice && String(discountPrice).trim() !== "" ? parseFloat(discountPrice) : null,
                description: description.trim() || null,
                category_id: parseInt(categoryId),
                featured: Boolean(featured),
                benefits: filteredBenefits.length > 0 ? filteredBenefits.join(", ") : null,
                procedure: filteredProcedure.length > 0 ? filteredProcedure.join(", ") : null,
                duration: duration.trim() || null,
            };
            
            const updatedService = await updateService(id, serviceData);

            console.log("Service updated successfully:", updatedService);
            
            // Redirect with notification parameters
            const updatedServiceName = updatedService.name || serviceName;
            router.push(`/admin/list-services?action=edit&type=success&name=${encodeURIComponent(updatedServiceName)}`);
            
        } catch (err) {
            console.error("Failed to update service:", err);
            
            let errorMessage = "Failed to update service.";
            if (err.message) {
                errorMessage = err.message;
            }
            
            setError(errorMessage);
            alert(`Error: ${errorMessage}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    // Delete service
    const handleDeleteService = async () => {
        if (!confirm("Are you sure you want to delete this service?")) return;
        
        try {
            const token = getAdminTokenSync();
            if (!token) {
                router.replace("/admin/login");
                return;
            }

            console.log("Deleting service ID:", id);
            
            await deleteService(id);
            
            console.log("Service deleted successfully");
            
            // Redirect with notification parameters
            router.push(`/admin/list-services?action=delete&type=success&name=${encodeURIComponent(serviceName)}`);
        } catch (err) {
            console.error("Failed to delete service:", err);
            alert(`Failed to delete service: ${err.message || 'Unknown error'}`);
        }
    };

    if (!isLoggedIn) return null;
    if (loading) return <p className="p-10 text-center text-gray-500">Loading service...</p>;

    const container = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } };
    const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } } };

    return (
        <div className="flex min-h-screen bg-gray-50">
            <main className="flex-1 p-6 lg:p-8">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <motion.div className="flex items-center justify-between mb-8" variants={fadeUp}>
                        <div className="flex items-center space-x-4">
                            <Link
                                href="/admin/list-services"
                                className="p-2 rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow duration-200 border border-gray-200"
                            >
                                <ArrowLeft className="h-5 w-5 text-gray-600" />
                            </Link>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Edit Service</h1>
                                <p className="text-gray-500 mt-1">Update service details</p>
                            </div>
                        </div>
                    </motion.div>

                    <div className="grid lg:grid-cols-2 gap-8">
                        {/* Form Section */}
                        <motion.div variants={container} initial="hidden" animate="visible">
                            <motion.div className="bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden" variants={fadeUp}>
                                <div className="bg-gray-100 p-5">
                                    <h2 className="text-lg font-semibold text-gray-800 flex items-center">
                                        <Save className="h-5 w-5 mr-2 text-gray-600" /> Edit Service Details
                                    </h2>
                                </div>

                                <form onSubmit={handleEditService} className="p-6 space-y-6">
                                    {error && (
                                        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                            <p className="text-red-600 text-sm">{error}</p>
                                        </div>
                                    )}

                                    {/* Service Name */}
                                    <div className="space-y-2">
                                        <label className="font-semibold text-gray-700 flex items-center">
                                            <Layers className="h-4 w-4 mr-2 text-gray-500" /> Service Name *
                                        </label>
                                        <input 
                                            type="text" 
                                            className={`w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-gray-300 transition-all duration-200 bg-gray-50 focus:bg-white ${serviceNameFont}`} 
                                            value={serviceName} 
                                            onChange={(e) => setServiceName(e.target.value)} 
                                            required 
                                        />
                                    </div>

                                    {/* Prices */}
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="font-semibold text-gray-700 flex items-center">
                                                <DollarSign className="h-4 w-4 mr-2 text-gray-500" /> Full Price *
                                            </label>
                                            <input 
                                                type="number" 
                                                step="0.01"
                                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-gray-300 transition-all duration-200 bg-gray-50 focus:bg-white" 
                                                value={fullPrice} 
                                                onChange={(e) => setFullPrice(e.target.value)} 
                                                required 
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="font-semibold text-gray-700 flex items-center">
                                                <DollarSign className="h-4 w-4 mr-2 text-gray-500" /> Discount Price
                                            </label>
                                            <input 
                                                type="number" 
                                                step="0.01"
                                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-gray-300 transition-all duration-200 bg-gray-50 focus:bg-white" 
                                                value={discountPrice} 
                                                onChange={(e) => setDiscountPrice(e.target.value)} 
                                            />
                                        </div>
                                    </div>

                                    {/* Category */}
                                    <div className="space-y-2">
                                        <label className="font-semibold text-gray-700 flex items-center">
                                            <Layers className="h-4 w-4 mr-2 text-gray-500" /> Category *
                                        </label>
                                        <select 
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-gray-300 transition-all duration-200 bg-gray-50 focus:bg-white" 
                                            value={categoryId} 
                                            onChange={(e) => setCategoryId(e.target.value)} 
                                            required
                                        >
                                            <option value="">Select a category</option>
                                            {categories.map((c) => (
                                                <option key={c.id} value={c.id}>{c.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Featured */}
                                    <div className="flex items-center space-x-3">
                                        <input 
                                            id="featured" 
                                            type="checkbox" 
                                            checked={featured} 
                                            onChange={(e) => setFeatured(e.target.checked)} 
                                            className="w-5 h-5 rounded border-gray-300 text-gray-800 focus:ring-gray-500" 
                                        />
                                        <label htmlFor="featured" className="text-gray-700 font-medium">Featured Service</label>
                                    </div>

                                    {/* Description */}
                                    <div className="space-y-2">
                                        <label className="font-semibold text-gray-700 flex items-center">
                                            <FileText className="h-4 w-4 mr-2 text-gray-500" /> Description
                                        </label>
                                        <textarea 
                                            className={`w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-gray-300 transition-all duration-200 bg-gray-50 focus:bg-white resize-none ${descriptionFont}`} 
                                            value={description} 
                                            onChange={(e) => setDescription(e.target.value)} 
                                            rows={4} 
                                        />
                                    </div>

                                    {/* Duration */}
                                    <div className="space-y-2">
                                        <label className="font-semibold text-gray-700 flex items-center">
                                            <List className="h-4 w-4 mr-2 text-gray-500" /> Duration
                                        </label>
                                        <input 
                                            type="text" 
                                            className={`w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-gray-300 transition-all duration-200 bg-gray-50 focus:bg-white ${durationFont}`} 
                                            placeholder="E.g. 30 mins" 
                                            value={duration} 
                                            onChange={(e) => setDuration(e.target.value)} 
                                        />
                                    </div>

                                    {/* Benefits */}
                                    <div className="space-y-2">
                                        <label className="font-semibold text-gray-700 flex items-center">Benefits</label>
                                        {benefits.map((b, i) => (
                                            <div key={i} className="flex items-center space-x-2">
                                                <input 
                                                    type="text" 
                                                    className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-gray-300 transition-all duration-200 bg-gray-50 focus:bg-white" 
                                                    placeholder={`Benefit ${i + 1}`} 
                                                    value={b} 
                                                    onChange={(e) => handleBenefitChange(i, e.target.value)} 
                                                />
                                                {benefits.length > 1 && (
                                                    <button 
                                                        type="button" 
                                                        onClick={() => removeBenefitField(i)} 
                                                        className="px-3 py-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                    >
                                                        Remove
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                        <button 
                                            type="button" 
                                            onClick={addBenefitField} 
                                            className="text-blue-500 text-sm mt-1 hover:text-blue-600 transition-colors"
                                        >
                                            + Add Benefit
                                        </button>
                                    </div>

                                    {/* Procedure */}
                                    <div className="space-y-2">
                                        <label className="font-semibold text-gray-700 flex items-center">Procedure</label>
                                        {procedure.map((p, i) => (
                                            <div key={i} className="flex items-center space-x-2">
                                                <input 
                                                    type="text" 
                                                    className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-gray-300 transition-all duration-200 bg-gray-50 focus:bg-white" 
                                                    placeholder={`Step ${i + 1}`} 
                                                    value={p} 
                                                    onChange={(e) => handleProcedureChange(i, e.target.value)} 
                                                />
                                                {procedure.length > 1 && (
                                                    <button 
                                                        type="button" 
                                                        onClick={() => removeProcedureField(i)} 
                                                        className="px-3 py-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                    >
                                                        Remove
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                        <button 
                                            type="button" 
                                            onClick={addProcedureField} 
                                            className="text-blue-500 text-sm mt-1 hover:text-blue-600 transition-colors"
                                        >
                                            + Add Step
                                        </button>
                                    </div>

                                    {/* Submit */}
                                    <motion.button 
                                        type="submit" 
                                        className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold shadow hover:shadow-md transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed" 
                                        disabled={isSubmitting}
                                    >
                                        {isSubmitting ? "Saving Changes..." : "Save Changes"}
                                    </motion.button>
                                </form>

                                {/* Delete */}
                                <div className="p-6 pt-0">
                                    <button 
                                        onClick={handleDeleteService} 
                                        className="w-full bg-red-600 text-white py-3 rounded-xl font-semibold shadow hover:shadow-md transition"
                                    >
                                        <Trash2 className="inline-block w-5 h-5 mr-2" /> Delete Service
                                    </button>
                                </div>
                            </motion.div>
                        </motion.div>

                        {/* Live Preview */}
                        <motion.div variants={container} initial="hidden" animate="visible">
                            <motion.div className="bg-white rounded-2xl shadow-md border border-gray-200 p-6 space-y-4" variants={fadeUp}>
                                <h2 className="text-lg font-semibold text-gray-800">Live Preview</h2>
                                <div className="border border-gray-200 rounded-xl p-4 bg-gray-50">
                                    <h3 className={`text-xl font-bold text-gray-900 mb-1 ${serviceNameFont}`}>{serviceName || "Service Name"}</h3>
                                    <p className="text-sm text-gray-500 mb-2">{categories.find(c => c.id === parseInt(categoryId))?.name || "Category"}</p>
                                    {description && <p className={`text-gray-700 text-sm mb-2 line-clamp-3 ${descriptionFont}`}>{description}</p>}
                                    {duration && <p className={`text-gray-900 text-sm mb-1 ${durationFont}`}><strong>Duration:</strong> {duration}</p>}
                                    {benefits.filter(Boolean).length > 0 && (
                                        <div className="mb-2">
                                            <p className="font-medium text-gray-700 text-sm">Benefits:</p>
                                            <ul className="list-disc list-inside text-gray-700 text-sm">
                                                {benefits.filter(Boolean).map((b, i) => <li key={i}>{b}</li>)}
                                            </ul>
                                        </div>
                                    )}
                                    {procedure.filter(Boolean).length > 0 && (
                                        <div className="mb-2">
                                            <p className="font-medium text-gray-700 text-sm">Procedure:</p>
                                            <ol className="list-decimal list-inside text-gray-700 text-sm">
                                                {procedure.filter(Boolean).map((p, i) => <li key={i}>{p}</li>)}
                                            </ol>
                                        </div>
                                    )}
                                    <div className="flex items-center space-x-4">
                                        <span className="font-bold text-gray-900">${fullPrice || "0.00"}</span>
                                        {discountPrice && <span className="text-green-600 font-semibold">${discountPrice}</span>}
                                    </div>
                                    {discountPrice && fullPrice > 0 && (
                                        <span className="text-xs font-medium text-green-600">
                                            {Math.round((1 - discountPrice / fullPrice) * 100)}% OFF
                                        </span>
                                    )}
                                    {featured && <div className="mt-2 text-xs font-semibold text-yellow-600">⭐ Featured Service</div>}
                                </div>
                            </motion.div>
                        </motion.div>
                    </div>
                </div>
            </main>
        </div>
    );
}
