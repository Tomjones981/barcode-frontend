import React, { useState, useEffect } from 'react'
import { Modal } from 'flowbite-react'
import { message, Pagination, Badge } from 'antd'
import { FaPlus, FaSync, FaBoxes, FaArrowUp, FaArrowDown } from "react-icons/fa"
import { BeatLoader } from 'react-spinners'
import axiosClient from '../../../../api/axiosClient'

const formatNumber = (number) => {
    return new Intl.NumberFormat().format(number)
}

const Index_Inventory = () => {
    const [loading, setLoading] = useState(true)
    const [products, setProducts] = useState([])
    const [openCreateModal, setOpenCreateModal] = useState(false)
    const [openEditModal, setOpenEditModal] = useState(false)
    const [openStockModal, setOpenStockModal] = useState(false)
    const [openHistoryModal, setOpenHistoryModal] = useState(false)

    const [formData, setFormData] = useState({
        product_name: "",
        sku: "",
        category: "",
        description: "",
        quantity: 0,
        reorder_level: 0,
        unit_price: 0,
        supplier: "",
        barcode: ""
    })

    const [stockOperation, setStockOperation] = useState({
        product_id: null,
        operation_type: "in",
        quantity: 0,
        notes: "",
        reference_number: ""
    })

    const [selectedProduct, setSelectedProduct] = useState(null)
    const [searchTerm, setSearchTerm] = useState("")
    const [currentPage, setCurrentPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)

    // Mock data - Replace with API calls
    useEffect(() => {
        fetchProducts()
    }, [])

    const fetchProducts = async () => {
        try {
            setLoading(true)
            // Replace with your actual API endpoint
            const mockProducts = [
                {
                    id: 1,
                    product_name: "Wireless Mouse",
                    sku: "WM-001",
                    category: "Electronics",
                    quantity: 150,
                    reorder_level: 50,
                    unit_price: 25.99,
                    supplier: "Tech Supplies Inc",
                    barcode: "123456789",
                    created_at: new Date().toISOString(),
                    status: "in_stock"
                },
                {
                    id: 2,
                    product_name: "USB-C Cable",
                    sku: "USB-C-002",
                    category: "Accessories",
                    quantity: 32,
                    reorder_level: 50,
                    unit_price: 9.99,
                    supplier: "Cable World",
                    barcode: "123456790",
                    created_at: new Date().toISOString(),
                    status: "low_stock"
                },
                {
                    id: 3,
                    product_name: "Mechanical Keyboard",
                    sku: "MK-003",
                    category: "Electronics",
                    quantity: 0,
                    reorder_level: 20,
                    unit_price: 89.99,
                    supplier: "KeyBoard Pro",
                    barcode: "123456791",
                    created_at: new Date().toISOString(),
                    status: "out_of_stock"
                },
                {
                    id: 4,
                    product_name: "Monitor Stand",
                    sku: "MS-004",
                    category: "Furniture",
                    quantity: 75,
                    reorder_level: 30,
                    unit_price: 45.50,
                    supplier: "Office Furniture Co",
                    barcode: "123456792",
                    created_at: new Date().toISOString(),
                    status: "in_stock"
                }
            ]
            setProducts(mockProducts)
        } catch (error) {
            console.error("Error fetching products:", error)
            message.error("Failed to load products")
        } finally {
            setLoading(false)
        }
    }

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData({ ...formData, [name]: value })
    }

    const handleStockChange = (e) => {
        const { name, value } = e.target
        setStockOperation({ ...stockOperation, [name]: value })
    }

    const handleOpenCreateModal = () => {
        setFormData({
            product_name: "",
            sku: "",
            category: "",
            description: "",
            quantity: 0,
            reorder_level: 0,
            unit_price: 0,
            supplier: "",
            barcode: ""
        })
        setOpenCreateModal(true)
    }

    const handleOpenEditModal = (product) => {
        setSelectedProduct(product)
        setFormData({
            product_name: product.product_name,
            sku: product.sku,
            category: product.category,
            description: product.description || "",
            quantity: product.quantity,
            reorder_level: product.reorder_level,
            unit_price: product.unit_price,
            supplier: product.supplier,
            barcode: product.barcode
        })
        setOpenEditModal(true)
    }

    const handleOpenStockModal = (product) => {
        setSelectedProduct(product)
        setStockOperation({
            product_id: product.id,
            operation_type: "in",
            quantity: 0,
            notes: "",
            reference_number: ""
        })
        setOpenStockModal(true)
    }

    const handleOpenHistoryModal = (product) => {
        setSelectedProduct(product)
        setOpenHistoryModal(true)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        try {
            // API call would go here
            message.success("Product created successfully!")
            setOpenCreateModal(false)
            fetchProducts()
        } catch (error) {
            console.error("Error creating product:", error)
            message.error("Failed to create product")
        } finally {
            setLoading(false)
        }
    }

    const handleUpdate = async (e) => {
        e.preventDefault()
        setLoading(true)
        try {
            // API call would go here
            message.success("Product updated successfully!")
            setOpenEditModal(false)
            fetchProducts()
        } catch (error) {
            console.error("Error updating product:", error)
            message.error("Failed to update product")
        } finally {
            setLoading(false)
        }
    }

    const handleStockOperation = async (e) => {
        e.preventDefault()
        setLoading(true)
        try {
            // API call would go here
            message.success(`Stock ${stockOperation.operation_type === 'in' ? 'added' : 'removed'} successfully!`)
            setOpenStockModal(false)
            fetchProducts()
        } catch (error) {
            console.error("Error processing stock operation:", error)
            message.error("Failed to process stock operation")
        } finally {
            setLoading(false)
        }
    }

    const getStatusBadge = (status, quantity, reorderLevel) => {
        if (quantity === 0) {
            return <Badge status="error" text="Out of Stock" />
        }
        if (quantity <= reorderLevel) {
            return <Badge status="warning" text="Low Stock" />
        }
        return <Badge status="success" text="In Stock" />
    }

    const filteredProducts = products.filter((p) =>
        `${p.product_name} ${p.sku} ${p.category}`.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const paginatedProducts = filteredProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize)

    const handlePageChange = (page, size) => {
        setCurrentPage(page)
        setPageSize(size)
    }

    if (loading && products.length === 0) {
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
                    <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Inventory Management</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Manage your product inventory — add, edit, and track stock levels.
                    </p>
                </div>
                <button
                    onClick={handleOpenCreateModal}
                    type="button"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                    <FaPlus /> Add Product
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Total Products</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{products.length}</p>
                        </div>
                        <FaBoxes className="text-3xl text-blue-500" />
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">In Stock</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {products.filter(p => p.quantity > 0).length}
                            </p>
                        </div>
                        <FaArrowDown className="text-3xl text-green-500" />
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Low Stock</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {products.filter(p => p.quantity > 0 && p.quantity <= p.reorder_level).length}
                            </p>
                        </div>
                        <FaArrowUp className="text-3xl text-yellow-500" />
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Out of Stock</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {products.filter(p => p.quantity === 0).length}
                            </p>
                        </div>
                        <FaBoxes className="text-3xl text-red-500" />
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
                            placeholder="Search products..."
                            className="flex-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm text-gray-800 dark:text-gray-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <button
                        onClick={fetchProducts}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 transition"
                    >
                        <FaSync /> Refresh
                    </button>
                </div>

                {/* Products Table */}
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-900">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">#</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Product Name</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">SKU</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Category</th>
                                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Quantity</th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Unit Price</th>
                                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {paginatedProducts.length > 0 ? (
                                paginatedProducts.map((product, i) => (
                                    <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-gray-900">
                                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                                            {(currentPage - 1) * pageSize + i + 1}
                                        </td>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-gray-100">
                                            {product.product_name}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                                            {product.sku}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                                            <span className="inline-block px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200 text-xs font-medium">
                                                {product.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-center font-semibold text-gray-900 dark:text-gray-100">
                                            {formatNumber(product.quantity)}
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            {getStatusBadge(product.status, product.quantity, product.reorder_level)}
                                        </td>
                                        <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-gray-100 text-right">
                                            ${product.unit_price.toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 text-right text-sm font-medium space-x-2">
                                            <button
                                                onClick={() => handleOpenStockModal(product)}
                                                className="inline-flex items-center px-3 py-1.5 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 hover:bg-green-200 dark:hover:bg-green-900 transition text-xs font-medium"
                                            >
                                                Stock
                                            </button>
                                            <button
                                                onClick={() => handleOpenEditModal(product)}
                                                className="inline-flex items-center px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition text-xs font-medium"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleOpenHistoryModal(product)}
                                                className="inline-flex items-center px-3 py-1.5 rounded-lg bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-purple-900 transition text-xs font-medium"
                                            >
                                                History
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="8" className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                                        No products found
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
                            {Math.min(currentPage * pageSize, filteredProducts.length)}
                        </span>{" "}
                        of <span className="font-semibold text-gray-900 dark:text-white">{filteredProducts.length}</span> products
                    </div>
                    <Pagination
                        current={currentPage}
                        pageSize={pageSize}
                        total={filteredProducts.length}
                        onChange={handlePageChange}
                        showSizeChanger
                        pageSizeOptions={['5', '10', '20', '50']}
                    />
                </div>
            </div>

            {/* Create Product Modal */}
            <Modal show={openCreateModal} onClose={() => setOpenCreateModal(false)} size="4xl">
                <Modal.Header>
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Add New Product</h2>
                        <p className="text-sm text-gray-600 dark:text-gray-300">Add a new product to your inventory</p>
                    </div>
                </Modal.Header>
                <Modal.Body className="p-6">
                    <form onSubmit={handleSubmit}>
                        {/* Product Information */}
                        <div className="mb-6">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
                                Product Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Product Name
                                    </label>
                                    <input
                                        type="text"
                                        name="product_name"
                                        value={formData.product_name}
                                        onChange={handleChange}
                                        className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                        placeholder="Enter product name"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        SKU
                                    </label>
                                    <input
                                        type="text"
                                        name="sku"
                                        value={formData.sku}
                                        onChange={handleChange}
                                        className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                        placeholder="Enter SKU"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Category
                                    </label>
                                    <input
                                        type="text"
                                        name="category"
                                        value={formData.category}
                                        onChange={handleChange}
                                        className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                        placeholder="Enter category"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Barcode
                                    </label>
                                    <input
                                        type="text"
                                        name="barcode"
                                        value={formData.barcode}
                                        onChange={handleChange}
                                        className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                        placeholder="Enter barcode"
                                    />
                                </div>
                            </div>
                            <div className="mt-4">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Description
                                </label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows="3"
                                    className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                    placeholder="Enter product description"
                                />
                            </div>
                        </div>

                        {/* Inventory & Pricing */}
                        <div className="mb-6">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
                                Inventory & Pricing
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Initial Quantity
                                    </label>
                                    <input
                                        type="number"
                                        name="quantity"
                                        value={formData.quantity}
                                        onChange={handleChange}
                                        min="0"
                                        className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                        placeholder="0"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Reorder Level
                                    </label>
                                    <input
                                        type="number"
                                        name="reorder_level"
                                        value={formData.reorder_level}
                                        onChange={handleChange}
                                        min="0"
                                        className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                        placeholder="0"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Unit Price
                                    </label>
                                    <input
                                        type="number"
                                        name="unit_price"
                                        value={formData.unit_price}
                                        onChange={handleChange}
                                        step="0.01"
                                        min="0"
                                        className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                        placeholder="0.00"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Supplier
                                    </label>
                                    <input
                                        type="text"
                                        name="supplier"
                                        value={formData.supplier}
                                        onChange={handleChange}
                                        className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                        placeholder="Enter supplier name"
                                        required
                                    />
                                </div>
                            </div>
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
                                    <FaPlus /> Create Product
                                </>}
                            </button>
                        </div>
                    </form>
                </Modal.Body>
            </Modal>

            {/* Edit Product Modal */}
            <Modal show={openEditModal} onClose={() => setOpenEditModal(false)} size="4xl">
                <Modal.Header>
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Edit Product</h2>
                        <p className="text-sm text-gray-600 dark:text-gray-300">Update product information</p>
                    </div>
                </Modal.Header>
                <Modal.Body className="p-6">
                    <form onSubmit={handleUpdate}>
                        {/* Product Information */}
                        <div className="mb-6">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
                                Product Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Product Name
                                    </label>
                                    <input
                                        type="text"
                                        name="product_name"
                                        value={formData.product_name}
                                        onChange={handleChange}
                                        className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                        placeholder="Enter product name"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        SKU
                                    </label>
                                    <input
                                        type="text"
                                        name="sku"
                                        value={formData.sku}
                                        onChange={handleChange}
                                        className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                        placeholder="Enter SKU"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Category
                                    </label>
                                    <input
                                        type="text"
                                        name="category"
                                        value={formData.category}
                                        onChange={handleChange}
                                        className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                        placeholder="Enter category"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Barcode
                                    </label>
                                    <input
                                        type="text"
                                        name="barcode"
                                        value={formData.barcode}
                                        onChange={handleChange}
                                        className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                        placeholder="Enter barcode"
                                    />
                                </div>
                            </div>
                            <div className="mt-4">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Description
                                </label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows="3"
                                    className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                    placeholder="Enter product description"
                                />
                            </div>
                        </div>

                        {/* Inventory & Pricing */}
                        <div className="mb-6">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
                                Inventory & Pricing
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Current Quantity
                                    </label>
                                    <input
                                        type="number"
                                        name="quantity"
                                        value={formData.quantity}
                                        onChange={handleChange}
                                        min="0"
                                        className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                        placeholder="0"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Reorder Level
                                    </label>
                                    <input
                                        type="number"
                                        name="reorder_level"
                                        value={formData.reorder_level}
                                        onChange={handleChange}
                                        min="0"
                                        className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                        placeholder="0"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Unit Price
                                    </label>
                                    <input
                                        type="number"
                                        name="unit_price"
                                        value={formData.unit_price}
                                        onChange={handleChange}
                                        step="0.01"
                                        min="0"
                                        className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                        placeholder="0.00"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Supplier
                                    </label>
                                    <input
                                        type="text"
                                        name="supplier"
                                        value={formData.supplier}
                                        onChange={handleChange}
                                        className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                        placeholder="Enter supplier name"
                                        required
                                    />
                                </div>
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
                                {loading ? <BeatLoader color="white" size={8} /> : "Update Product"}
                            </button>
                        </div>
                    </form>
                </Modal.Body>
            </Modal>

            {/* Stock In/Out Modal */}
            <Modal show={openStockModal} onClose={() => setOpenStockModal(false)}>
                <Modal.Header>
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Stock Operation</h2>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                            {selectedProduct && `Manage stock for ${selectedProduct.product_name}`}
                        </p>
                    </div>
                </Modal.Header>
                <Modal.Body className="p-6">
                    <form onSubmit={handleStockOperation}>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                Operation Type
                            </label>
                            <div className="flex gap-4">
                                <label className="flex items-center">
                                    <input
                                        type="radio"
                                        name="operation_type"
                                        value="in"
                                        checked={stockOperation.operation_type === "in"}
                                        onChange={handleStockChange}
                                        className="rounded"
                                    />
                                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                        <FaArrowDown className="text-green-500" /> Stock In
                                    </span>
                                </label>
                                <label className="flex items-center">
                                    <input
                                        type="radio"
                                        name="operation_type"
                                        value="out"
                                        checked={stockOperation.operation_type === "out"}
                                        onChange={handleStockChange}
                                        className="rounded"
                                    />
                                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                        <FaArrowUp className="text-red-500" /> Stock Out
                                    </span>
                                </label>
                            </div>
                        </div>

                        {selectedProduct && (
                            <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg border border-blue-200 dark:border-blue-800">
                                <p className="text-sm text-gray-700 dark:text-gray-300">
                                    Current Stock: <span className="font-bold text-blue-600 dark:text-blue-400">{formatNumber(selectedProduct.quantity)}</span>
                                </p>
                            </div>
                        )}

                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Quantity
                            </label>
                            <input
                                type="number"
                                name="quantity"
                                value={stockOperation.quantity}
                                onChange={handleStockChange}
                                min="1"
                                className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                placeholder="Enter quantity"
                                required
                            />
                        </div>

                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Reference Number
                            </label>
                            <input
                                type="text"
                                name="reference_number"
                                value={stockOperation.reference_number}
                                onChange={handleStockChange}
                                className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                placeholder="PO#, Invoice#, etc."
                            />
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Notes
                            </label>
                            <textarea
                                name="notes"
                                value={stockOperation.notes}
                                onChange={handleStockChange}
                                rows="3"
                                className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3 py-2"
                                placeholder="Add any additional notes..."
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                            <button
                                type="button"
                                onClick={() => setOpenStockModal(false)}
                                className="px-6 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200 font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="inline-flex justify-center items-center gap-2 px-6 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white shadow-sm transition disabled:opacity-50 font-medium"
                            >
                                {loading ? <BeatLoader color="white" size={8} /> : "Process"}
                            </button>
                        </div>
                    </form>
                </Modal.Body>
            </Modal>

            {/* Stock History Modal */}
            <Modal show={openHistoryModal} onClose={() => setOpenHistoryModal(false)} size="3xl">
                <Modal.Header>
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Stock History</h2>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                            {selectedProduct && `History for ${selectedProduct.product_name}`}
                        </p>
                    </div>
                </Modal.Header>
                <Modal.Body className="p-6">
                    <div className="space-y-3">
                        {/* Sample History Records */}
                        {[
                            {
                                id: 1,
                                type: "in",
                                quantity: 50,
                                reference: "PO-2024-001",
                                date: "2024-04-15",
                                notes: "Received from supplier"
                            },
                            {
                                id: 2,
                                type: "out",
                                quantity: 20,
                                reference: "INV-2024-045",
                                date: "2024-04-14",
                                notes: "Sold to customer"
                            },
                            {
                                id: 3,
                                type: "in",
                                quantity: 30,
                                reference: "PO-2024-002",
                                date: "2024-04-12",
                                notes: "Received from supplier"
                            }
                        ].map((record) => (
                            <div key={record.id} className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                                <div className={`mt-1 ${record.type === 'in' ? 'text-green-500' : 'text-red-500'}`}>
                                    {record.type === 'in' ? <FaArrowDown size={20} /> : <FaArrowUp size={20} />}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="font-medium text-gray-900 dark:text-white">
                                            {record.quantity} units {record.type === 'in' ? 'added' : 'removed'}
                                        </span>
                                        <span className="text-xs text-gray-500 dark:text-gray-400">{record.date}</span>
                                    </div>
                                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">
                                        Ref: <span className="font-mono text-xs bg-gray-200 dark:bg-gray-600 px-2 py-0.5 rounded">{record.reference}</span>
                                    </p>
                                    {record.notes && (
                                        <p className="text-sm text-gray-500 dark:text-gray-400 italic">{record.notes}</p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </Modal.Body>
            </Modal>
        </div>
    )
}

export default Index_Inventory
 