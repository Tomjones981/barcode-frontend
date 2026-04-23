import React, { useState, useEffect } from 'react'
import { Modal } from 'flowbite-react'
import { message, Pagination, Badge } from 'antd'
import { FaPlus, FaSync, FaTags } from "react-icons/fa"
import { BeatLoader } from 'react-spinners'
import axiosClient from '../../../../api/axiosClient'

const formatNumber = (number) => {
    return new Intl.NumberFormat().format(number)
}

const Index_Category = () => {
    const [loading, setLoading] = useState(true);
    const [errors, setErrors] = useState({});
    const [categories, setCategories] = useState([]);
    const [openCreateModal, setOpenCreateModal] = useState(false);
    const [openEditModal, setOpenEditModal] = useState(false);

    const [formData, setFormData] = useState({
        category_name: "",
        description: "",
        status: ""
    })

    const [selectedCategory, setSelectedCategory] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
 
    useEffect(() => {
        fetchCategories()
    }, [])

    const fetchCategories = async () => {
        try {
            setLoading(true)
            const response = await axiosClient.get('/admin-fetch-categories')
            setCategories(response.data)
        } finally {
            setLoading(false)
        }
    }

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    
        setErrors({
            ...errors,
            [e.target.name]: null
        });
    };
    

    const handleOpenCreateModal = () => {
        setFormData({
            category_name: "",
            description: "",
            status: "active"
        })
        setOpenCreateModal(true)
    }

    const handleOpenEditModal = (category) => {
        setSelectedCategory(category)
        setFormData({
            category_name: category.category_name,
            description: category.description || "",
            status: category.status
        })
        setOpenEditModal(true)
    }

     const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await axiosClient.post("/admin-create-category", formData, {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("access_token")}`
                }
            });

            console.log("Category record created:", response.data);
            message.success("Category Created successfully!");
            setOpenCreateModal(false);  
            setFormData({  
                category_name: "",
                description: "",
                status: "active"
            });
            fetchCategories();
        } catch (error) {
                console.error("Error creating category record:", error.response?.data);

                if (error.response && error.response.status === 422) {
                    setErrors(error.response.data.errors);

                    // Optional toast
                    message.error(error.response.data.errors.category_name?.[0] || "Validation error");
                } else {
                    message.error("Failed to create category!");
                }
            } finally {
            setLoading(false);
        }
    };

     
    const handleUpdate = async (e) => {
            e.preventDefault();
            setLoading(true);
        
            try {
                const response = await axiosClient.put(`/admin-update-category/${selectedCategory.id}`, formData, {
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("access_token")}`
                    }
                });
        
                message.success("Record updated successfully!");
                setOpenEditModal(false);
                fetchCategories();
            } catch (error) {
                console.error("Error updating category record:", error.response?.data);

                if (error.response && error.response.status === 422) {
                    setErrors(error.response.data.errors); 
                    message.error(error.response.data.errors.category_name?.[0] || "Validation error");
                } else {
                    message.error("Failed to update category!");
                }
            } finally {
                setLoading(false);
            }
        };

    const handleDelete = async (categoryId) => {
        try {
            setLoading(true)
            // API call would go here
            message.success("Category deleted successfully!")
            fetchCategories()
        } catch (error) {
            console.error("Error deleting category:", error)
            message.error("Failed to delete category")
        } finally {
            setLoading(false)
        }
    }

    const getStatusBadge = (status) => {
        if (status === "active") {
            return <Badge status="success" text="Active" />
        }
        return <Badge status="default" text="Inactive" />
    }

    const filteredCategories = categories.filter((c) =>
        `${c.category_name} ${c.description}`.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const paginatedCategories = filteredCategories.slice((currentPage - 1) * pageSize, currentPage * pageSize)

    const handlePageChange = (page, size) => {
        setCurrentPage(page)
        setPageSize(size)
    }

    if (loading && categories.length === 0) {
        return (
            <div className="flex justify-center items-center h-96">
                <BeatLoader color="#3b82f6" />
            </div>
        )
    }

    return (
        <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between gap-4 mb-6">
                <div>
                    <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Category Management</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Manage product categories — create, edit, and organize product classifications.
                    </p>
                </div>
                <button
                    onClick={handleOpenCreateModal}
                    type="button"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                    <FaPlus /> Add Category
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Total Categories</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{categories.length}</p>
                        </div>
                        <FaTags className="text-3xl text-blue-500" />
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Active Categories</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {categories.filter(c => c.status === "active").length}
                            </p>
                        </div>
                        <FaTags className="text-3xl text-green-500" />
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Total Products</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {categories.reduce((sum, c) => sum + (c.product_count || 0), 0)}
                            </p>
                        </div>
                        <FaTags className="text-3xl text-purple-500" />
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-gray-800 shadow-sm rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
                {/* Search Bar */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-2 w-full md:w-1/2">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Search</span>
                        <input
                            type="search"
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value)
                                setCurrentPage(1)
                            }}
                            placeholder="Search categories..."
                            className="flex-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm text-gray-800 dark:text-gray-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <button
                        onClick={fetchCategories}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 transition"
                    >
                        <FaSync /> Refresh
                    </button>
                </div>

                {/* Categories Table */}
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-900">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">#</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Category Name</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Description</th>
                                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Products</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Created</th>
                                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {paginatedCategories.length > 0 ? (
                                paginatedCategories.map((category, i) => (
                                    <tr key={category.id} className="hover:bg-gray-50 dark:hover:bg-gray-900">
                                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                                            {(currentPage - 1) * pageSize + i + 1}
                                        </td>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-gray-100">
                                            <div className="flex items-center gap-2">
                                                <FaTags className="text-blue-500" />
                                                {category.category_name}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                                            {category.description}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-center font-semibold text-gray-900 dark:text-gray-100">
                                            <span className="inline-block px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 text-xs font-medium">
                                                {formatNumber(category.product_count || 0)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            {getStatusBadge(category.status)}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                                            {new Date(category.created_at).toLocaleDateString(undefined, {
                                                year: "numeric",
                                                month: "short",
                                                day: "numeric",
                                            })}
                                        </td>
                                        <td className="px-6 py-4 text-right text-sm font-medium space-x-2">
                                            <button
                                                onClick={() => handleOpenEditModal(category)}
                                                className="inline-flex items-center px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition text-xs font-medium"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(category.id)}
                                                className="inline-flex items-center px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900 transition text-xs font-medium"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="7" className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                                        No categories found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-200 dark:border-gray-600 flex justify-between items-center">
                    <div className="text-sm text-gray-600 dark:text-gray-300">
                        Showing <span className="font-semibold text-gray-900 dark:text-white">{(currentPage - 1) * pageSize + 1}</span> to{" "}
                        <span className="font-semibold text-gray-900 dark:text-white">
                            {Math.min(currentPage * pageSize, filteredCategories.length)}
                        </span>{" "}
                        of <span className="font-semibold text-gray-900 dark:text-white">{filteredCategories.length}</span> categories
                    </div>
                    <Pagination
                        current={currentPage}
                        pageSize={pageSize}
                        total={filteredCategories.length}
                        onChange={handlePageChange}
                        showSizeChanger
                        pageSizeOptions={['5', '10', '20', '50']}
                    />
                </div>
            </div>

            {/* Create Category Modal */}
            <Modal show={openCreateModal} onClose={() => { setOpenCreateModal(false); setErrors({}); }} size="2xl">
                <Modal.Header>
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Add New Category</h2>
                        <p className="text-sm text-gray-600 dark:text-gray-300">Create a new product category</p>
                    </div>
                </Modal.Header>
                <Modal.Body className="p-6">
                    <form onSubmit={handleSubmit}>
                        {/* Category Information */}
                        <div className="mb-6">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
                                Category Information
                            </h3>

                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Category Name
                                </label>
                                <input
                                    type="text"
                                    name="category_name"
                                    value={formData.category_name}
                                    onChange={handleChange}
                                    className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                    placeholder="Enter category name (e.g., Electronics, Furniture)"
                                    required
                                />
                                {errors.category_name && (
                                    <p className="text-red-500 text-sm mt-1">
                                        {errors.category_name[0]}
                                    </p>
                                )}
                            </div>

                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Description
                                </label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows="4"
                                    className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                    placeholder="Enter category description"
                                />
                            </div>

                            {/* <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Status
                                </label>
                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                    className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                    required
                                >
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div> */}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                            <button
                                type="button"
                                onClick={() => setOpenCreateModal(false)}
                                className="px-6 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200 font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="inline-flex justify-center items-center gap-2 px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition disabled:opacity-50 font-medium"
                            >
                                {loading ? <BeatLoader color="white" size={8} /> : <>
                                    <FaPlus /> Create Category
                                </>}
                            </button>
                        </div>
                    </form>
                </Modal.Body>
            </Modal>

            {/* Edit Category Modal */}
            <Modal show={openEditModal} onClose={() => { setOpenEditModal(false); setErrors({}); }} size="2xl">
                                        
                <Modal.Header>
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Edit Category</h2>
                        <p className="text-sm text-gray-600 dark:text-gray-300">Update category information</p>
                    </div>
                </Modal.Header>
                <Modal.Body className="p-6">
                    <form onSubmit={handleUpdate}>
                        {/* Category Information */}
                        <div className="mb-6">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
                                Category Information
                            </h3>

                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Category Name
                                </label>
                                <input
                                    type="text"
                                    name="category_name"
                                    value={formData.category_name}
                                    onChange={handleChange}
                                    className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                    placeholder="Enter category name"
                                    required
                                />
                                {errors.category_name && (
                                    <p className="text-red-500 text-sm mt-1">
                                        {errors.category_name[0]}
                                    </p>
                                )}
                            </div>

                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Description
                                </label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows="4"
                                    className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                    placeholder="Enter category description"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Status
                                </label>
                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                    className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                    required
                                >
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                            <button
                                type="button"
                                onClick={() => setOpenEditModal(false)}
                                className="px-6 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200 font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="inline-flex justify-center items-center gap-2 px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition disabled:opacity-50 font-medium"
                            >
                                {loading ? <BeatLoader color="white" size={8} /> : "Update Category"}
                            </button>
                        </div>
                    </form>
                </Modal.Body>
            </Modal>
        </div>
    )
}

export default Index_Category
