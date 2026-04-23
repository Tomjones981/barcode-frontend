
import React, { useState, useEffect } from 'react'
import { BeatLoader } from 'react-spinners'  
import { DatePicker } from 'antd';
import { Button, Modal } from 'flowbite-react'; 
import {  message, Pagination } from 'antd'; 
import { FaEye, FaRegEdit, FaFileExcel } from "react-icons/fa";
import { FiUpload, FiDownload, FiPlus, FiFilter, FiSearch } from "react-icons/fi";
import { HiEllipsisVertical } from 'react-icons/hi2';
import axiosClient from '../../../../api/axiosClient'
import Hospital_Bill_Report from '../Reports/Endorsement/Hospital_Bill_Report';
 
const formatNumber = (number) => {
    return new Intl.NumberFormat().format(number);
};

const Hospital_Bill_Info = () => {
    const [loading, setLoading] = useState(true);
    const [logBooks, setLogBooks] = useState([]);
    const [selectedMonth, setSelectedMonth] = useState(null);
    const [openCreateModal, setOpenCreateModal] = useState(false);
    const [preview, setPreview] = useState(null);


    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
          setPreview(URL.createObjectURL(file));
        }
      };


    const handleMonthChange = async (date, dateeString) => {

    }
    
    const [formData, setFormData] = useState({
        date: "",
        name: "",
        age: "",
        address: "", 
        beneficiary_name: "", 
        hospital_name: "", 
        amount: "", 
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value});
    };


    const handleOpenCreateModal = () => {
        setFormData({  
            date: "",
            name: "",
            age: "",
            address: "", 
            beneficiary_name: "", 
            hospital_name: "", 
            amount: "", 
        });  
        setOpenCreateModal(true);
    };
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await axiosClient.post("/logbook-hospital-bill-create", formData, {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("access_token")}`
                }
            });

            console.log("Logbook record created:", response.data);
            message.success("Record added successfully!");
            setOpenCreateModal(false);  
            setFormData({  
                date: "",
                name: "",
                age: "",
                address: "", 
                beneficiary_name: "", 
                hospital_name: "", 
                amount: "", 
            });
            fetchLogBooks();
        } catch (error) {
            console.error("Error creating logbook record:", error.response?.data);
            message.error("Failed to create record!");
        } finally {
            setLoading(false);
        }
    };
    
    const handleDateChange = (date, dateString) => {
        setFormData({ ...formData, date: dateString });
    };

        useEffect(() => {
            fetchLogBooks();
        }, []);
    
        const fetchLogBooks = async () => {
            try {
                const response = await axiosClient.get("/logbook-hospital-bill-fetch");
                setLogBooks(response.data);
            } catch (error) {
                console.error("Error fetching logbook data:", error);
            } finally {
                setLoading(false);
            }
        };

        const [searchTerm, setSearchTerm] = useState('');
        const handleSearchChange = (e) => {
            setSearchTerm(e.target.value);
        };
    
        const [selectedPurpose, setSelectedPurpose] = useState('');
        const handlePurposeChange = (e) => {
            setSelectedPurpose(e.target.value);
        };
    
        const filteredLogBooks = logBooks.filter((log) => {
            return (
                (selectedPurpose === '' || log.hospital_name === selectedPurpose) &&
                log.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
        });

        const [openViewModal, setOpenViewModal] = useState(false);
        const [selectedResident, setSelectedResident] = useState(null);
        const handleViewClick = (resident) => {
            setSelectedResident(resident);
            setOpenViewModal(true);
        };


        const [openEditModal, setOpenEditModal] = useState(false);
        const [selectedLog, setSelectedLog] = useState(null);
        const handleEditClick = (record) => {
            setSelectedLog(record);
            setFormData({
                date: record.date, 
                name: record.name,
                age: record.age,
                address: record.address, 
                beneficiary_name: record.beneficiary_name, 
                hospital_name: record.hospital_name, 
                amount: record.amount, 
            });
            setOpenEditModal(true);
        };
        

        const handleUpdate = async (e) => {
            e.preventDefault();
            setLoading(true);
        
            try {
                const response = await axiosClient.put(`/logbook-hospital-bill-update/${selectedLog.id}`, formData, {
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("access_token")}`
                    }
                });
        
                message.success("Record updated successfully!");
                setOpenEditModal(false);
                fetchLogBooks();
            } catch (error) {
                console.error("Error updating logbook record:", error.response?.data);
                message.error("Failed to update record!");
            } finally {
                setLoading(false);
            }
        };

        const handleExport = async () => {
            try {
                const response = await axiosClient.get("/logbook-hospital-bill-export", {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
                    },
                    responseType: "blob",  
                });
         
                const url = window.URL.createObjectURL(new Blob([response.data]));
                const link = document.createElement("a");
                link.href = url;
                link.setAttribute("download", "logbook_hospital_bill.xlsx");  
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
        
                message.success("Export successful!");
            } catch (error) {
                console.error("Error exporting logbook data:", error);
                message.error("Failed to export records!");
            }
        };

    const [importFile, setImportFile] = useState(null);    
    const [openImportModal, setOpenImportModal] = useState(false);
    const handleFileChange = (e) => {
        setImportFile(e.target.files[0]);
    };
    
    const handleImport = async () => {
        if (!importFile) {
            message.error("Please select a file to import.");
            return;
        }
    
        const formData = new FormData();
        formData.append("file", importFile);
    
        try {
            setLoading(true);
            const response = await axiosClient.post("/logbook-hospital-bill-import", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                    Authorization: `Bearer ${localStorage.getItem("access_token")}`
                }
            });
    
            message.success("Import successful!");
            setOpenImportModal(false);
            setImportFile(null);
            fetchLogBooks();  
        } catch (error) {
            console.error("Error importing logbook data:", error.response?.data);
            message.error("Failed to import records!");
        } finally {
            setLoading(false);
        }
    };



    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const paginatedLogBooks = filteredLogBooks.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    const handlePageChange = (page, pageSize) => {
        setCurrentPage(page);
        setPageSize(pageSize);
    };

    const [openReportModal, setOpenReportModal] = useState(false);
         
  return ( 
       <div className='min-h-screen bg-gray-50 dark:bg-gray-900 p-6 md:p-8'>
            {/* Header Section */}
            <div className='mb-8 bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800'>
                <div className='flex items-start justify-between gap-4'>
                    <div className='flex items-start gap-4'>
                        <div className='bg-blue-600 text-white p-3 rounded-lg flex-shrink-0'>
                            <span className='text-2xl'>💊</span>
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                                Hospital Bill Assistance
                            </h1>
                            <p className="text-gray-600 dark:text-gray-400 text-sm">
                                Manage and track all hospital bill assistance entries
                            </p>
                        </div>
                    </div>
                    <div className='bg-white dark:bg-gray-800 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 flex-shrink-0'>
                        <p className='text-sm text-gray-600 dark:text-gray-400'>Total:</p>
                        <p className='text-2xl font-bold text-blue-600 dark:text-blue-400'>{filteredLogBooks.length}</p>
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className='flex flex-wrap gap-3 mb-6 justify-end'>
                <button 
                    type='button' 
                    onClick={() => setOpenReportModal(true)}  
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200"
                >
                    📊 Reports
                </button>
                <button 
                    onClick={handleExport} 
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200"
                >
                    <FiDownload className="text-base" />
                    Export
                </button>
                <button 
                    onClick={() => setOpenImportModal(true)} 
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200"
                >
                    <FiUpload className="text-base" />
                    Import
                </button>
                <button 
                    onClick={handleOpenCreateModal} 
                    type='button' 
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-md"
                >
                    <FiPlus className="text-lg" />
                    Add Record
                </button>
            </div>

            {/* Main Card */}
            <div className='w-full bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700'>
                
                {/* Filter Section */}
                <div className='p-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900'>
                    <div className='flex flex-col md:flex-row gap-6'>
                        <div className='flex-1'>
                            <label className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3'>
                                Filter by Hospital
                            </label>
                            <select 
                                name="purpose" 
                                value={selectedPurpose}  
                                onChange={handlePurposeChange}   
                                className='w-full h-11 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:focus:ring-blue-400 transition-all p-3'
                            >
                                <option value="">All Records</option> 
                            </select>
                        </div>
                        <div className='flex-1'>
                            <label className='block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3'>
                                Search by Name
                            </label>
                            <div className="relative">
                                <input 
                                    type="search" 
                                    value={searchTerm} 
                                    onChange={handleSearchChange}   
                                    className="w-full h-11 pl-4 pr-4 text-sm text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all" 
                                    placeholder="Search by client name..." 
                                />
                                <FiSearch className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Table Section */}
                <div className="overflow-hidden">  
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-gray-600 dark:text-gray-300">
                            <thead className="bg-gray-100 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600 sticky top-0">
                                <tr>
                                    <th className="px-6 py-4 text-left font-semibold text-gray-900 dark:text-gray-200 text-xs uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-4 text-left font-semibold text-gray-900 dark:text-gray-200 text-xs uppercase tracking-wider">Client Name</th>
                                    <th className="px-6 py-4 text-left font-semibold text-gray-900 dark:text-gray-200 text-xs uppercase tracking-wider">Age</th>
                                    <th className="px-6 py-4 text-left font-semibold text-gray-900 dark:text-gray-200 text-xs uppercase tracking-wider">Address</th>  
                                    <th className="px-6 py-4 text-left font-semibold text-gray-900 dark:text-gray-200 text-xs uppercase tracking-wider">Hospital</th> 
                                    <th className="px-6 py-4 text-left font-semibold text-gray-900 dark:text-gray-200 text-xs uppercase tracking-wider">Amount</th> 
                                    <th className="px-6 py-4 text-center font-semibold text-gray-900 dark:text-gray-200 text-xs uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {loading ? (
                                    <tr>
                                        <td colSpan="7" className="text-center py-12">
                                            <div className="flex justify-center items-center gap-3">
                                                <BeatLoader color="#3b82f6" size={10} />
                                                <span className="text-gray-500 dark:text-gray-400">Loading records...</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : paginatedLogBooks.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="text-center py-12">
                                            <div className="text-gray-500 dark:text-gray-400">
                                                <p className="text-lg font-medium">No records found</p>
                                                <p className="text-sm mt-1">Try adjusting your search filters</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedLogBooks.map((log) => (
                                        <tr key={log.id} className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="text-gray-900 dark:text-gray-200 font-semibold">{log.date}</span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-gray-900 dark:text-gray-200 font-medium">{log.name}</td> 
                                            <td className="px-6 py-4 whitespace-nowrap text-gray-900 dark:text-gray-200">{log.age}</td> 
                                            <td className="px-6 py-4 whitespace-nowrap text-gray-900 dark:text-gray-200 max-w-xs truncate" title={log.address}>{log.address}</td> 
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 border border-green-300 dark:border-green-700">
                                                    {log.hospital_name}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="text-gray-900 dark:text-gray-200 font-bold">
                                                    ₱{formatNumber(Number(log.amount).toFixed(2))}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center justify-center gap-3">
                                                    <button 
                                                        onClick={() => handleViewClick(log)} 
                                                        className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                                                        title="View details"
                                                    >
                                                        <FaEye className="text-lg" />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleEditClick(log)} 
                                                        className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                                                        title="Edit record"
                                                    >
                                                        <FaRegEdit className="text-lg" />
                                                    </button>
                                                </div>
                                            </td>   
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {filteredLogBooks.length > 0 && (
                        <div className="flex justify-between items-center px-6 py-4 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                Showing <span className="font-semibold text-gray-900 dark:text-gray-200">{(currentPage - 1) * pageSize + 1}</span> to <span className="font-semibold text-gray-900 dark:text-gray-200">{Math.min(currentPage * pageSize, filteredLogBooks.length)}</span> of <span className="font-semibold text-gray-900 dark:text-gray-200">{filteredLogBooks.length}</span> records
                            </div>
                            <Pagination
                                current={currentPage}
                                pageSize={pageSize}
                                total={filteredLogBooks.length}
                                onChange={handlePageChange}
                                showSizeChanger
                                pageSizeOptions={['5', '10', '20', '50']}
                                className="dark:text-gray-200"
                            />
                        </div>
                    )}
                </div>
            </div>
 
            {/* Create Modal */}
            <Modal show={openCreateModal} size='2xl' onClose={() => setOpenCreateModal(false)} popup>
                <Modal.Header className='border-b border-gray-200 dark:border-gray-700 bg-blue-50 dark:bg-blue-900/20 rounded-t-lg'>
                    <div>
                        <h1 className='font-bold text-xl text-gray-900 dark:text-white'>➕ Add New Hospital Bill Record</h1>
                        <p className='text-sm text-gray-600 dark:text-gray-400 mt-1'>Fill in the details below to create a new entry</p>
                    </div>
                </Modal.Header>
                <Modal.Body className='pt-8'>
                <form onSubmit={handleSubmit}>
                    <div className='space-y-6'>
                        {/* Row 1: Date and Age */}
                        <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
                            <div>
                                <label htmlFor="date" className="block text-sm font-bold text-gray-900 dark:text-white mb-3">
                                    📅 Date <span className='text-red-500 text-lg'>*</span>
                                </label>
                                <DatePicker 
                                    onChange={handleDateChange} 
                                    format="YYYY-MM-DD" 
                                    className='w-full h-11 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all p-3'
                                    required
                                    placeholder='Select date'
                                />
                            </div>
                            <div>
                                <label htmlFor="age" className="block text-sm font-bold text-gray-900 dark:text-white mb-3">👤 Age <span className='text-red-500 text-lg'>*</span></label>
                                <input 
                                    type="number" 
                                    name="age" 
                                    value={formData.age}  
                                    onChange={handleChange} 
                                    className="w-full h-11 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all p-3" 
                                    placeholder="e.g., 45"
                                    required
                                />
                            </div>
                        </div>

                        {/* Client Name */}
                        <div>
                            <label htmlFor="name" className="block text-sm font-bold text-gray-900 dark:text-white mb-3">👨‍💼 Client Name <span className='text-red-500 text-lg'>*</span></label>
                            <input 
                                type="text" 
                                name="name" 
                                value={formData.name}  
                                onChange={handleChange} 
                                className="w-full h-11 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all p-3" 
                                placeholder="Enter full name"
                                required 
                            />
                        </div>

                        {/* Address */}
                        <div>
                            <label htmlFor="address" className="block text-sm font-bold text-gray-900 dark:text-white mb-3">📍 Address <span className='text-red-500 text-lg'>*</span></label>
                            <input 
                                type="text" 
                                name="address" 
                                value={formData.address} 
                                onChange={handleChange}  
                                className="w-full h-11 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all p-3" 
                                placeholder="Enter address"
                                required 
                            />
                        </div>

                        {/* Beneficiary Name */}
                        <div>
                            <label htmlFor="beneficiary_name" className="block text-sm font-bold text-gray-900 dark:text-white mb-3">🤝 Beneficiary Name <span className='text-red-500 text-lg'>*</span></label>
                            <input 
                                type="text" 
                                name="beneficiary_name" 
                                value={formData.beneficiary_name} 
                                onChange={handleChange}  
                                className="w-full h-11 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all p-3" 
                                placeholder="Enter beneficiary name"
                                required 
                            />
                        </div>

                        {/* Hospital Name */}
                        <div>
                            <label htmlFor="hospital_name" className="block text-sm font-bold text-gray-900 dark:text-white mb-3">🏥 Hospital Name <span className='text-red-500 text-lg'>*</span></label>
                            <input 
                                type="text" 
                                name="hospital_name" 
                                value={formData.hospital_name} 
                                onChange={handleChange}  
                                className="w-full h-11 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all p-3" 
                                placeholder="Enter hospital name"
                                required 
                            />
                        </div>

                        {/* Amount */}
                        <div>
                            <label htmlFor="amount" className="block text-sm font-bold text-gray-900 dark:text-white mb-3">💰 Amount (₱) <span className='text-red-500 text-lg'>*</span></label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xl text-gray-500">₱</span>
                                <input 
                                    type="number" 
                                    step="0.01"
                                    name="amount" 
                                    value={formData.amount} 
                                    onChange={handleChange}  
                                    className="w-full h-11 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all p-3 pl-8" 
                                    placeholder="0.00"
                                    required 
                                />
                            </div>
                        </div>
                    </div>
                    
                    <div className='flex justify-end gap-3 mt-8 pt-6 border-t border-gray-200 dark:border-gray-700'>
                        <button 
                            type="button" 
                            onClick={() => setOpenCreateModal(false)}
                            className='px-6 py-2.5 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg font-semibold transition-all duration-200'
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            disabled={loading}  
                            className={`px-6 py-2.5 text-white bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-all duration-200 inline-flex items-center gap-2 shadow-md ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            {loading ? (
                                <>
                                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 100 8v4a8 8 0 01-8-8z"></path>
                                    </svg>
                                    Creating...
                                </>
                            ) : (
                                <>
                                    <FiPlus className='text-lg' />
                                    Create Record
                                </>
                            )}
                        </button>
                    </div>
                </form>
                </Modal.Body>
            </Modal>

            {/* View Modal */}
            <Modal show={openViewModal} size='2xl' onClose={() => setOpenViewModal(false)}>
                <Modal.Header className='border-b border-gray-200 dark:border-gray-700 bg-blue-50 dark:bg-blue-900/20 rounded-t-lg'>
                    <div>
                        <h1 className='font-bold text-xl text-gray-900 dark:text-white'>👁️ View Record Details</h1>
                        <p className='text-sm text-gray-600 dark:text-gray-400 mt-1'>Complete information about the hospital bill record</p>
                    </div>
                </Modal.Header>
                <Modal.Body className='pt-8'>
                    {selectedResident && (
                        <div className="space-y-5">
                            <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
                                <div className="p-5 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                    <p className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">📅 Date</p>
                                    <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{selectedResident.date}</p>
                                </div>
                                <div className="p-5 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                    <p className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">👤 Age</p>
                                    <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{selectedResident.age} years</p>
                                </div>
                            </div>

                            <div className="p-5 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                <p className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">👨‍💼 Client Name</p>
                                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{selectedResident.name}</p>
                            </div>

                            <div className="p-5 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                <p className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">📍 Address</p>
                                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{selectedResident.address}</p>
                            </div>

                            <div className="p-5 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                <p className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">🤝 Beneficiary Name</p>
                                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{selectedResident.beneficiary_name}</p>
                            </div>

                            <div className="p-5 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                <p className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-2">🏥 Hospital Name</p>
                                <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-bold bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 border border-green-300 dark:border-green-700">
                                    {selectedResident.hospital_name}
                                </span>
                            </div>

                            <div className="p-5 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800/50">
                                <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-2">💰 Amount</p>
                                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">₱{formatNumber(Number(selectedResident.amount).toFixed(2))}</p>
                            </div>
                        </div>
                    )}
                </Modal.Body>
                <Modal.Footer className='flex justify-end gap-3 border-t border-gray-200 dark:border-gray-700 pt-4'>
                    <button 
                        onClick={() => setOpenViewModal(false)}  
                        className="px-6 py-2.5 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg font-semibold transition-all duration-200"
                    >
                        Close
                    </button>
                    <button 
                        onClick={() => {handleEditClick(selectedResident); setOpenViewModal(false);}} 
                        className="px-6 py-2.5 text-white bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-all duration-200 inline-flex items-center gap-2 shadow-md"
                    >
                        <FaRegEdit />
                        Edit Record
                    </button>
                </Modal.Footer>
            </Modal>

            {/* Edit Modal */}
            <Modal show={openEditModal} size='2xl' onClose={() => setOpenEditModal(false)}>
                <Modal.Header className='border-b border-gray-200 dark:border-gray-700 bg-blue-50 dark:bg-blue-900/20 rounded-t-lg'>
                    <div>
                        <h1 className='font-bold text-xl text-gray-900 dark:text-white'>✏️ Edit Hospital Bill Record</h1>
                        <p className='text-sm text-gray-600 dark:text-gray-400 mt-1'>Update the details of this hospital bill record</p>
                    </div>
                </Modal.Header>
                <Modal.Body className='pt-8'>
                    <form onSubmit={handleUpdate}>
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 dark:text-white mb-3">👨‍💼 Client Name <span className='text-red-500 text-lg'>*</span></label>
                                    <input 
                                        type="text" 
                                        name="name" 
                                        value={formData.name} 
                                        onChange={handleChange} 
                                        className="w-full h-11 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all p-3" 
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 dark:text-white mb-3">👤 Age <span className='text-red-500 text-lg'>*</span></label>
                                    <input 
                                        type="number" 
                                        name="age" 
                                        value={formData.age} 
                                        onChange={handleChange} 
                                        className="w-full h-11 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all p-3"
                                    />
                                </div> 
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 dark:text-white mb-3">📍 Address <span className='text-red-500 text-lg'>*</span></label>
                                    <input 
                                        type="text" 
                                        name="address" 
                                        value={formData.address} 
                                        onChange={handleChange} 
                                        className="w-full h-11 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all p-3"
                                        required
                                    />
                                </div>    
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 dark:text-white mb-3">🤝 Beneficiary Name <span className='text-red-500 text-lg'>*</span></label>
                                    <input 
                                        type="text" 
                                        name="beneficiary_name" 
                                        value={formData.beneficiary_name} 
                                        onChange={handleChange} 
                                        className="w-full h-11 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all p-3"
                                        required
                                    />
                                </div> 
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 dark:text-white mb-3">🏥 Hospital Name <span className='text-red-500 text-lg'>*</span></label>
                                    <input 
                                        type="text" 
                                        name="hospital_name" 
                                        value={formData.hospital_name} 
                                        onChange={handleChange} 
                                        className="w-full h-11 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all p-3"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-900 dark:text-white mb-3">💰 Amount (₱) <span className='text-red-500 text-lg'>*</span></label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xl text-gray-500">₱</span>
                                        <input 
                                            type="number" 
                                            step="0.01"
                                            name="amount" 
                                            value={formData.amount} 
                                            onChange={handleChange} 
                                            className="w-full h-11 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all p-3 pl-8"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                            <button 
                                type="button" 
                                onClick={() => setOpenEditModal(false)} 
                                className="px-6 py-2.5 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg font-semibold transition-all duration-200"
                            >
                                Cancel
                            </button> 
                            <button 
                                type="submit" 
                                disabled={loading}  
                                className={`px-6 py-2.5 text-white bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-all duration-200 inline-flex items-center gap-2 shadow-md ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                {loading ? (
                                    <>
                                        <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 100 8v4a8 8 0 01-8-8z"></path>
                                        </svg>
                                        Updating...
                                    </>
                                ) : (
                                    <>
                                        <FaRegEdit />
                                        Update Record
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </Modal.Body>
            </Modal> 

            {/* Import Modal */}
            <Modal show={openImportModal} size='md' onClose={() => setOpenImportModal(false)}>
                <Modal.Header className='border-b border-gray-200 dark:border-gray-700 bg-blue-50 dark:bg-blue-900/20 rounded-t-lg'>
                    <div>
                        <h1 className='font-bold text-lg text-gray-900 dark:text-white'>📤 Import Hospital Bill Records</h1>
                        <p className='text-sm text-gray-600 dark:text-gray-400 mt-1'>Upload an Excel or CSV file to import records</p>
                    </div>
                </Modal.Header>
                <Modal.Body className='pt-8'>
                    <div className="space-y-6">
                        <div className="border-2 border-dashed border-blue-300 dark:border-blue-600 rounded-lg p-8 text-center hover:border-blue-500 dark:hover:border-blue-400 transition-colors bg-blue-50 dark:bg-blue-900/10">
                            <FaFileExcel className="text-5xl text-blue-600 dark:text-blue-400 mx-auto mb-3" />
                            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                Drag and drop your file here or click to browse
                            </p>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">
                                Supported formats: XLSX, XLS, CSV
                            </p>
                            <input 
                                type="file" 
                                accept=".xlsx,.xls,.csv" 
                                onChange={handleFileChange} 
                                className="hidden"
                                id="file-input"
                            />
                            <label htmlFor="file-input" className="cursor-pointer text-blue-600 dark:text-blue-400 font-bold hover:text-blue-700 dark:hover:text-blue-300 text-sm">
                                Click to select file
                            </label>
                        </div>
                        
                        {importFile && (
                            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-lg p-4 flex items-center gap-3">
                                <FaFileExcel className="text-green-600 dark:text-green-400 text-2xl flex-shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-green-900 dark:text-green-200 truncate">✓ {importFile.name}</p>
                                    <p className="text-xs text-green-700 dark:text-green-300 mt-1">{(importFile.size / 1024).toFixed(2)} KB</p>
                                </div>
                            </div>
                        )}
                    </div>
                </Modal.Body>
                <Modal.Footer className='flex justify-end gap-3 border-t border-gray-200 dark:border-gray-700 pt-4'>
                    <button 
                        onClick={() => {setOpenImportModal(false); setImportFile(null);}}
                        className="px-6 py-2.5 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg font-semibold transition-all duration-200"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleImport}  
                        disabled={loading || !importFile}  
                        className={`px-6 py-2.5 text-white bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-all duration-200 inline-flex items-center gap-2 shadow-md ${(loading || !importFile) ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {loading ? (
                            <>
                                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 100 8v4a8 8 0 01-8-8z"></path>
                                </svg>
                                Importing...
                            </>
                        ) : (
                            <>
                                <FiUpload />
                                Import File
                            </>
                        )}
                    </button>
                </Modal.Footer>
            </Modal>

            {/* Report Modal */}
            <Modal show={openReportModal} size='5xl' onClose={() => setOpenReportModal(false)}>
                <Modal.Header className='border-b border-gray-200 dark:border-gray-700 bg-blue-50 dark:bg-blue-900/20 rounded-t-lg'>
                    <div>
                        <h1 className='font-bold text-lg text-gray-900 dark:text-white'>📊 Hospital Bill Report</h1>
                        <p className='text-sm text-gray-600 dark:text-gray-400 mt-1'>Detailed analysis and summary of hospital bill records</p>
                    </div>
                </Modal.Header>
                <Modal.Body className='pt-6'>
                    <Hospital_Bill_Report/>
                </Modal.Body>
            </Modal>
       </div>
     
  )
}

export default Hospital_Bill_Info