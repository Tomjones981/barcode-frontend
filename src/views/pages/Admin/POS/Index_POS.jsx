import React, { useState, useEffect } from 'react'
import { Modal } from 'flowbite-react'
import { FaShoppingCart, FaBarcode, FaCashRegister, FaReceipt, FaTimes, FaCheck } from 'react-icons/fa'
import { BeatLoader } from 'react-spinners'
import { message } from 'antd'

const formatCurrency = (amount) => {
    return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
    }).format(amount)
}

const Index_POS = () => {
    const [loading, setLoading] = useState(true)
    const [products, setProducts] = useState([])
    const [scanInput, setScanInput] = useState('')
    const [cart, setCart] = useState([])
    const [customerName, setCustomerName] = useState('Walk-in Customer')
    const [paymentMethod, setPaymentMethod] = useState('cash')
    const [tenderedAmount, setTenderedAmount] = useState('')
    const [openPaymentModal, setOpenPaymentModal] = useState(false)
    const [openReceiptModal, setOpenReceiptModal] = useState(false)
    const [recentSale, setRecentSale] = useState(null)

    useEffect(() => {
        fetchProducts()
    }, [])

    const fetchProducts = async () => {
        setLoading(true)
        try {
            const mockInventory = [
                { id: 1, product_name: 'Wireless Mouse', sku: 'WM-001', barcode: '123456789', price: 25.99, stock: 150, category: 'Electronics' },
                { id: 2, product_name: 'USB-C Cable', sku: 'USBC-002', barcode: '123456790', price: 9.99, stock: 120, category: 'Accessories' },
                { id: 3, product_name: 'Mechanical Keyboard', sku: 'MK-003', barcode: '123456791', price: 89.99, stock: 35, category: 'Electronics' },
                { id: 4, product_name: 'Notebook Set', sku: 'NS-004', barcode: '123456792', price: 12.50, stock: 80, category: 'Office Supplies' },
                { id: 5, product_name: 'Bluetooth Speaker', sku: 'BS-005', barcode: '123456793', price: 49.99, stock: 45, category: 'Electronics' },
            ]
            setProducts(mockInventory)
        } catch (error) {
            console.error('Error loading inventory', error)
            message.error('Unable to load product list.')
        } finally {
            setLoading(false)
        }
    }

    const cartTotals = cart.reduce(
        (totals, item) => {
            const lineTotal = item.price * item.quantity
            totals.subtotal += lineTotal
            totals.tax += lineTotal * 0.12
            return totals
        },
        { subtotal: 0, tax: 0 }
    )

    const totalAmount = cartTotals.subtotal + cartTotals.tax
    const changeAmount = tenderedAmount ? Number(tenderedAmount) - totalAmount : 0

    const handleScan = () => {
        if (!scanInput.trim()) return
        const code = scanInput.trim()
        const product = products.find((item) => item.barcode === code || item.sku === code)
        if (!product) {
            message.error('Product not found. Please check SKU or barcode.')
            setScanInput('')
            return
        }
        const existing = cart.find((item) => item.id === product.id)
        if (existing) {
            setCart((prev) => prev.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item))
        } else {
            setCart((prev) => [...prev, { ...product, quantity: 1 }])
        }
        setScanInput('')
        message.success(`${product.product_name} added to cart.`)
    }

    const handleQuantityChange = (productId, value) => {
        if (Number(value) <= 0) return
        setCart((prev) => prev.map((item) => item.id === productId ? { ...item, quantity: Number(value) } : item))
    }

    const handleRemoveItem = (productId) => {
        setCart((prev) => prev.filter((item) => item.id !== productId))
    }

    const handleClearCart = () => {
        setCart([])
    }

    const handleCompleteSale = () => {
        if (!cart.length) {
            message.warning('Add items to cart before checkout.')
            return
        }
        setOpenPaymentModal(true)
    }

    const handleConfirmPayment = () => {
        if (!customerName.trim()) {
            message.error('Please add customer name or use Walk-in Customer.')
            return
        }
        if (!tenderedAmount || Number(tenderedAmount) < totalAmount) {
            message.error('Amount tendered is not enough.')
            return
        }
        const sale = {
            id: new Date().getTime(),
            customer: customerName,
            payment_method: paymentMethod,
            total: totalAmount,
            tendered: Number(tenderedAmount),
            change: changeAmount,
            items: cart,
            timestamp: new Date().toLocaleString(),
        }
        setRecentSale(sale)
        setOpenPaymentModal(false)
        setOpenReceiptModal(true)
        setCart([])
        setTenderedAmount('')
        message.success('Payment completed successfully.')
    }

    return (
        <div className="max-w-8xl mx-auto">
            <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Point of Sale</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Scan products, build the cart, and complete the sale quickly.</p>
                </div>
                <button
                    onClick={handleCompleteSale}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white shadow-sm transition"
                >
                    <FaCashRegister /> Checkout
                </button>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-[2.2fr_1fr] gap-6">
                <div className="bg-white dark:bg-gray-800 shadow-sm rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-6">
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Scan Barcode / SKU</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={scanInput}
                                    onChange={(e) => setScanInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleScan()}
                                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Enter barcode or SKU and press Enter"
                                />
                                <button
                                    type="button"
                                    onClick={handleScan}
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition"
                                >
                                    <FaBarcode /> Scan
                                </button>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                            <div className="rounded-xl bg-gray-50 dark:bg-gray-900 p-4 border border-gray-200 dark:border-gray-700">
                                <p className="text-xs text-gray-500 dark:text-gray-400">Items</p>
                                <p className="text-2xl font-semibold text-gray-900 dark:text-white">{cart.length}</p>
                            </div>
                            <div className="rounded-xl bg-gray-50 dark:bg-gray-900 p-4 border border-gray-200 dark:border-gray-700">
                                <p className="text-xs text-gray-500 dark:text-gray-400">Subtotal</p>
                                <p className="text-2xl font-semibold text-gray-900 dark:text-white">₱{(cartTotals.subtotal)}</p>
                            </div>
                            <div className="rounded-xl bg-gray-50 dark:bg-gray-900 p-4 border border-gray-200 dark:border-gray-700">
                                <p className="text-xs text-gray-500 dark:text-gray-400">Tax</p>
                                <p className="text-2xl font-semibold text-gray-900 dark:text-white">₱{(cartTotals.tax)}</p>
                            </div>
                            <div className="rounded-xl bg-gray-50 dark:bg-gray-900 p-4 border border-gray-200 dark:border-gray-700">
                                <p className="text-xs text-gray-500 dark:text-gray-400">Total</p>
                                <p className="text-2xl font-semibold text-gray-900 dark:text-white">₱{(totalAmount)}</p>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-900">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Item</th>
                                    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Qty</th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Price</th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Total</th>
                                    <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800">
                                {cart.length > 0 ? (
                                    cart.map((item) => (
                                        <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-900">
                                            <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-200">
                                                <div className="font-medium">{item.product_name}</div>
                                                <div className="text-xs text-gray-500 dark:text-gray-400">{item.sku}</div>
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={item.quantity}
                                                    onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                                                    className="w-20 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-center text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                />
                                            </td>
                                            <td className="px-4 py-3 text-right text-sm text-gray-700 dark:text-gray-200">₱{(item.price)}</td>
                                            <td className="px-4 py-3 text-right text-sm font-semibold text-gray-900 dark:text-white">₱{(item.price * item.quantity)}</td>
                                            <td className="px-4 py-3 text-right">
                                                <button
                                                    onClick={() => handleRemoveItem(item.id)}
                                                    className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900 transition text-xs"
                                                >
                                                    <FaTimes /> Remove
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                                            No scanned products yet. Scan a barcode or SKU to add items.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="text-sm text-gray-600 dark:text-gray-300">Scan or type product barcode/SKU, then press Enter.</div>
                        <button
                            onClick={handleClearCart}
                            disabled={!cart.length}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition disabled:opacity-50"
                        >
                            Clear Cart
                        </button>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-white dark:bg-gray-800 shadow-sm rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                        <div className="flex items-center gap-3 mb-5">
                            <FaReceipt className="text-blue-600 text-2xl" />
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Order Summary</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Review totals and customer details before payment.</p>
                            </div>
                        </div>
                        <div className="space-y-4 text-sm text-gray-700 dark:text-gray-300">
                            <div className="flex justify-between">
                                <span>Customer</span>
                                <span>{customerName}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Items</span>
                                <span>{cart.length}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Subtotal</span>
                                <span>₱{(cartTotals.subtotal)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Tax (12%)</span>
                                <span>₱{(cartTotals.tax)}</span>
                            </div>
                            <div className="border-t border-gray-200 dark:border-gray-700 pt-4 flex justify-between text-lg font-semibold text-gray-900 dark:text-white">
                                <span>Total</span>
                                <span>₱{(totalAmount)}</span>
                            </div>
                        </div>
                        <div className="mt-6 grid gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Customer Name</label>
                                <input
                                    type="text"
                                    value={customerName}
                                    onChange={(e) => setCustomerName(e.target.value)}
                                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Payment Method</label>
                                <select
                                    value={paymentMethod}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="cash">Cash</option>
                                    <option value="card">Card</option>
                                    <option value="mobile">Mobile Pay</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Amount Tendered</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={tenderedAmount}
                                    onChange={(e) => setTenderedAmount(e.target.value)}
                                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Enter payment amount"
                                />
                            </div>
                            <div className="rounded-xl bg-gray-50 dark:bg-gray-900 p-4 border border-gray-200 dark:border-gray-700">
                                <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400 mb-2">
                                    <span>Change Due</span>
                                    <span>₱{Math.max(changeAmount, 0).toFixed(2)}</span>
                                </div>
                                <div className="text-xs text-gray-500 dark:text-gray-400">Payment must be equal or greater than total to complete sale.</div>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-gray-800 shadow-sm rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <FaShoppingCart className="text-blue-600 text-2xl" />
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Quick Actions</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Common checkout tools for fast service.</p>
                            </div>
                        </div>
                        <div className="grid gap-3">
                            <button
                                type="button"
                                onClick={handleCompleteSale}
                                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-green-600 hover:bg-green-700 text-white transition"
                            >
                                <FaCashRegister /> Complete Sale
                            </button>
                            <button
                                type="button"
                                onClick={() => { setCart([]); setTenderedAmount(''); message.info('Cart cleared.') }}
                                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                            >
                                <FaTimes /> Clear Cart
                            </button>
                            <button
                                type="button"
                                onClick={() => setOpenReceiptModal(true)}
                                disabled={!recentSale}
                                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition disabled:opacity-50"
                            >
                                <FaReceipt /> View Last Receipt
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <Modal show={openPaymentModal} onClose={() => setOpenPaymentModal(false)} size="2xl">
                <Modal.Header>
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Confirm Payment</h2>
                        <p className="text-sm text-gray-600 dark:text-gray-300">Review the order and finalize the sale.</p>
                    </div>
                </Modal.Header>
                <Modal.Body>
                    <div className="space-y-4 p-4">
                        <div className="rounded-xl bg-gray-50 dark:bg-gray-900 p-4 border border-gray-200 dark:border-gray-700">
                            <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400 mb-2">
                                <span>Customer</span>
                                <span>{customerName}</span>
                            </div>
                            <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400 mb-2">
                                <span>Payment Type</span>
                                <span className="capitalize">{paymentMethod}</span>
                            </div>
                            <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400 mb-2">
                                <span>Total</span>
                                <span>{formatCurrency(totalAmount)}</span>
                            </div>
                            <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400">
                                <span>Tendered</span>
                                <span>{formatCurrency(Number(tenderedAmount) || 0)}</span>
                            </div>
                        </div>
                        <div className="text-sm text-gray-700 dark:text-gray-300">
                            After confirming payment, the sale will be recorded and the cart cleared.
                        </div>
                        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                            <button
                                type="button"
                                onClick={() => setOpenPaymentModal(false)}
                                className="px-5 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmPayment}
                                className="px-5 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white transition"
                            >
                                Confirm Payment
                            </button>
                        </div>
                    </div>
                </Modal.Body>
            </Modal>

            <Modal show={openReceiptModal} onClose={() => setOpenReceiptModal(false)} size="2xl">
                <Modal.Header>
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Sale Receipt</h2>
                        <p className="text-sm text-gray-600 dark:text-gray-300">Review the last completed transaction.</p>
                    </div>
                </Modal.Header>
                <Modal.Body>
                    {recentSale ? (
                        <div className="space-y-4 p-4">
                            <div className="rounded-xl bg-gray-50 dark:bg-gray-900 p-4 border border-gray-200 dark:border-gray-700">
                                <div className="mb-4">
                                    <div className="text-sm text-gray-500 dark:text-gray-400">Date</div>
                                    <div className="font-medium text-gray-900 dark:text-white">{recentSale.timestamp}</div>
                                </div>
                                <div className="grid gap-2 text-sm text-gray-700 dark:text-gray-300">
                                    <div className="flex justify-between">
                                        <span>Customer</span>
                                        <span>{recentSale.customer}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Payment Method</span>
                                        <span className="capitalize">{recentSale.payment_method}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Total</span>
                                        <span>{formatCurrency(recentSale.total)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Tendered</span>
                                        <span>{formatCurrency(recentSale.tendered)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Change</span>
                                        <span>{formatCurrency(recentSale.change)}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 overflow-x-auto">
                                <table className="min-w-full text-sm text-left text-gray-700 dark:text-gray-300">
                                    <thead className="border-b border-gray-200 dark:border-gray-700">
                                        <tr>
                                            <th className="px-3 py-2">Item</th>
                                            <th className="px-3 py-2 text-right">Qty</th>
                                            <th className="px-3 py-2 text-right">Price</th>
                                            <th className="px-3 py-2 text-right">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentSale.items.map((item) => (
                                            <tr key={item.id} className="border-b border-gray-200 dark:border-gray-700">
                                                <td className="px-3 py-2">{item.product_name}</td>
                                                <td className="px-3 py-2 text-right">{item.quantity}</td>
                                                <td className="px-3 py-2 text-right">₱{item.price}</td>
                                                <td className="px-3 py-2 text-right">₱{(item.price * item.quantity)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    onClick={() => setOpenReceiptModal(false)}
                                    className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="p-6 text-center text-gray-500 dark:text-gray-400">No recent sale available yet.</div>
                    )}
                </Modal.Body>
            </Modal>
        </div>
    )
}

export default Index_POS
