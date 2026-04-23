import React, { useState, useEffect } from 'react'
import { BeatLoader } from 'react-spinners'  
import { DatePicker, Space } from 'antd';
import { AiOutlineEye, AiOutlineEdit, AiOutlineDelete } from 'react-icons/ai';
import { Button, Modal } from 'flowbite-react'; 
import {  message, Pagination } from 'antd'; 
import { FaEye, FaRegEdit, FaPlus, FaSync, FaFilter } from "react-icons/fa";
import { FiUpload, FiDownload } from "react-icons/fi";
import axiosClient from '../../../../api/axiosClient'
import Financial_Assistance from '../Reports/Endorsement/Financial_Assistance'
 
const formatNumber = (number) => {
    return new Intl.NumberFormat().format(number);
};

const Record_List = () => {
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
        client_name: "",
        age: "",
        gender: "",
        address: "",
        purpose: "",
        beneficiary: "",
        hospital_or_institutional: "",
        contact_number: "",
        amount: ""
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value});
    };


    const handleOpenCreateModal = () => {
        setFormData({  
            date: "",
            client_name: "",
            age: "",
            gender: "",
            address: "",
            purpose: "",
            beneficiary: "",
            hospital_or_institutional: "",
            contact_number: "",
            amount: ""
        });  
        setOpenCreateModal(true);
    };
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await axiosClient.post("/log-book-create", formData, {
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
                client_name: "",
                age: "",
                gender: "",
                address: "",
                purpose: "",
                beneficiary: "",
                hospital_or_institutional: "",
                contact_number: "",
                amount: ""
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
                const response = await axiosClient.get("/log-book-fetching");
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
                (selectedPurpose === '' || log.purpose === selectedPurpose) &&
                log.client_name.toLowerCase().includes(searchTerm.toLowerCase())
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
                client_name: record.client_name,
                age: record.age,
                gender: record.gender,
                address: record.address,
                purpose: record.purpose,
                beneficiary: record.beneficiary,
                hospital_or_institutional: record.hospital_or_institutional,
                contact_number: record.contact_number,
                amount: record.amount
            });
            setOpenEditModal(true);
        };
        

        const handleUpdate = async (e) => {
            e.preventDefault();
            setLoading(true);
        
            try {
                const response = await axiosClient.put(`/log-book-update/${selectedLog.id}`, formData, {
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
                const response = await axiosClient.get("/logbook-export", {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
                    },
                    responseType: "blob",  
                });
         
                const url = window.URL.createObjectURL(new Blob([response.data]));
                const link = document.createElement("a");
                link.href = url;
                link.setAttribute("download", "logbook_records.xlsx");  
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
            const response = await axiosClient.post("/logbook-import", formData, {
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
         

    // const handlePrint = () => {
    //     const printableArea = document.getElementById("printable-area");
    
    //     if (!printableArea) {
    //         console.error("Printable area not found!");   
    //         return;
    //     }
    
    //     const printContent = printableArea.innerHTML;
    //     const originalContent = document.body.innerHTML;
    
    //     document.body.innerHTML = printContent;
    //     window.print();
    //     document.body.innerHTML = originalContent;
    // };
  return ( 
       <div className='p-5'>
            <div className='w-full bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'>
                
                {/* Professional Header */}
                <div className='bg-gradient-to-r from-blue-500/10 to-blue-600/10 dark:from-blue-900/30 dark:to-blue-800/30 px-6 py-5 border-b border-blue-200/50 dark:border-blue-900/50'>
                    <div className='flex items-center justify-between'>
                        <div className='flex items-center gap-3'>
                            <div className='bg-gradient-to-br from-blue-500 to-blue-600 p-3 rounded-lg'>
                                <FaFilter className='text-white text-lg' />
                            </div>
                            <div>
                                <h1 className='text-2xl font-semibold text-gray-900 dark:text-white'>
                                    Financial Assistance Records
                                </h1>
                                <p className='text-sm text-gray-600 dark:text-gray-300'>
                                    Manage and track all financial assistance entries
                                </p>
                            </div>
                        </div>
                        <div className='flex items-center gap-2'>
                            <span className='text-sm font-medium text-gray-600 dark:text-gray-300'>
                                Total: <span className='text-blue-600 dark:text-blue-400 font-bold'>{filteredLogBooks.length}</span>
                            </span>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className='px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-600 flex flex-wrap gap-2 items-center justify-end'>
                    <button type='button' onClick={() => setOpenReportModal(true)} className='flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200'>
                        <FaSync className='text-blue-600 dark:text-blue-400' />
                        Reports
                    </button>
                    <button onClick={handleExport} className='flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200'>
                        <FiDownload className='text-blue-600 dark:text-blue-400' />
                        Export
                    </button>
                    <button onClick={() => setOpenImportModal(true)} className='flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200'>
                        <FiUpload className='text-indigo-600 dark:text-indigo-400' />
                        Import
                    </button>
                    <button onClick={() => handleOpenCreateModal(true)} type='button' className='flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white rounded-lg transition-all duration-200 font-medium'>
                        <FaPlus className='text-lg' />
                        Add Record
                    </button>
                </div>

                
                {/* Filters Section */}
                <div className='px-6 py-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-600 flex flex-col sm:flex-row gap-4'>
                    <div className='flex-1'>
                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                            Filter by Purpose
                        </label>
                        <select name="purpose" value={selectedPurpose} onChange={handlePurposeChange} className='w-full h-10 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 px-3'>
                            <option value="" className='font-light'>All Records</option>
                            <option value="cash_assistance" className='font-light'>Cash Assistance</option>
                            <option value="medical_assistance" className='font-light'>Medical Assistance</option>
                            <option value="burial_assistance" className='font-light'>Burial Assistance</option>
                            <option value="educational" className='font-light'>Educational Assistance</option>
                        </select>
                    </div>
                    <div className='flex-1'>
                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                            Search by Name
                        </label>
                        <div className='relative'>
                            <div className='absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none'>
                                <svg className='w-4 h-4 text-gray-500 dark:text-gray-400' aria-hidden='true' xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'>
                                    <path stroke='currentColor' strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='m19 19-4-4m0-7A7 7 0 1 1 1 8a7 7 0 0 1 14 0Z' />
                                </svg>
                            </div>
                            <input type='search' value={searchTerm} onChange={handleSearchChange} className='block w-full p-2 ps-10 text-sm text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500' placeholder='Search by client name...' />
                        </div>
                    </div>
                </div>

                {/* Table Section */}
                <div id="printable-area" className="h-[40rem]">  
                    <div className="max-h-[37rem] overflow-y-auto">
                        <table className="w-full">
                            <thead className="text-gray-700 dark:text-gray-200 sticky top-0 bg-gradient-to-r from-gray-100 to-gray-50 dark:from-gray-700 dark:to-gray-600 border-b border-gray-300 dark:border-gray-600">
                                <tr>
                                    {["Date", "Client's Name", "Gender", "Address", "Purpose", "Beneficiary", "Amount", "Actions"].map((header, index) => (
                                        <th key={index} className="px-4 py-3 text-sm font-semibold tracking-wide text-left">
                                            <div className="flex items-center gap-1">
                                                <p>{header}</p>
                                            </div>
                                        </th>
                                    ))}
                                </tr>
                            </thead> 
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {loading ? (
                                    <tr>
                                        <td colSpan="9" className="text-center text-blue-500 dark:text-gray-400 py-8">
                                            <p className="flex justify-center"><BeatLoader size={12} /></p>
                                        </td>
                                    </tr>
                                ) : paginatedLogBooks.length === 0 ? (
                                    <tr>
                                        <td colSpan="9" className="text-center text-gray-500 dark:text-gray-400 py-8">
                                            <div className='text-center'>
                                                <FaFilter className='text-4xl text-gray-300 dark:text-gray-600 mx-auto mb-2' />
                                                <p className='font-medium'>No records found</p>
                                                <p className='text-sm'>Try adjusting your filters or search criteria</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedLogBooks.map((log) => (
                                        <tr key={log.id} className="bg-white dark:bg-gray-800 hover:bg-blue-50/50 dark:hover:bg-gray-700/50 transition-colors duration-150">
                                            <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-200 whitespace-nowrap font-medium">
                                                {log.date}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-200 whitespace-nowrap">{log.client_name}</td>
                                            <td className="px-4 py-3 text-sm whitespace-nowrap">
                                                <span className={`px-3 py-1 text-xs font-semibold uppercase rounded-full ${
                                                  log.gender === 'male' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200' : 'bg-pink-100 text-pink-700 dark:bg-pink-900 dark:text-pink-200'
                                                }`}>
                                                    {log.gender}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-200 whitespace-nowrap">{log.address}</td>
                                            <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-200 whitespace-nowrap">
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-lg ${
                                                  log.purpose === 'cash_assistance' ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200' :
                                                  log.purpose === 'medical_assistance' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-200' :
                                                  log.purpose === 'burial_assistance' ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200' :
                                                  'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200'
                                                }`}>
                                                    {log.purpose === "educational" ? "Educational" : log.purpose === "cash_assistance" ? "Cash" : log.purpose === "medical_assistance" ? "Medical" : log.purpose === "burial_assistance" ? "Burial" : "Unknown"}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-200 whitespace-nowrap">{log.beneficiary === "himself" ? "Himself" : log.beneficiary === "herself" ? "Herself" : log.beneficiary === "parent" ? "Parent" : "Unknown"}</td>
                                            <td className="px-4 py-3 text-sm text-gray-900 dark:text-white whitespace-nowrap font-semibold">₱{formatNumber(Number(log.amount).toFixed(2))}</td>
                                            <td className="px-4 py-3 text-sm whitespace-nowrap flex gap-2">
                                                <button onClick={() => handleViewClick(log)} className="bg-blue-50 dark:bg-blue-900/30 px-3 py-1.5 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-all duration-200 border border-blue-200 dark:border-blue-700" title='View'><FaEye className='text-sm' /></button>
                                                <button onClick={() => handleEditClick(log)} className="bg-green-50 dark:bg-green-900/30 px-3 py-1.5 rounded-lg text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/50 transition-all duration-200 border border-green-200 dark:border-green-700" title='Edit'><FaRegEdit className='text-sm' /></button>
                                            </td>   
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div> 
                    {/* Pagination */}
                    <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-200 dark:border-gray-600 flex justify-between items-center">
                        <div className='text-sm text-gray-600 dark:text-gray-300'>
                            Showing <span className='font-semibold text-gray-900 dark:text-white'>{(currentPage - 1) * pageSize + 1}</span> to <span className='font-semibold text-gray-900 dark:text-white'>{Math.min(currentPage * pageSize, filteredLogBooks.length)}</span> of <span className='font-semibold text-gray-900 dark:text-white'>{filteredLogBooks.length}</span> records
                        </div>
                        <Pagination
                            current={currentPage}
                            pageSize={pageSize}
                            total={filteredLogBooks.length}
                            onChange={handlePageChange}
                            showSizeChanger
                            pageSizeOptions={['5', '10', '20', '50', '100']}
                            className='flex justify-end'
                        />
                    </div>
                </div>
 
                <Modal show={openCreateModal} size='5xl' onClose={() => setOpenCreateModal(false)} popup>
                    {/* Professional Modal Header */}
                    <div className='bg-gradient-to-r from-green-500/10 to-green-600/10 dark:from-green-900/30 dark:to-green-800/30 px-6 py-5 border-b border-green-200/50 dark:border-green-900/50 flex items-center gap-3'>
                        <div className='bg-gradient-to-br from-green-500 to-green-600 p-3 rounded-lg'>
                            <FaPlus className='text-white text-lg' />
                        </div>
                        <div>
                            <h2 className='text-xl font-semibold text-gray-900 dark:text-white'>Create New Record</h2>
                            <p className='text-sm text-gray-600 dark:text-gray-300'>Add a new financial assistance entry to the system</p>
                        </div>
                    </div>
                    
                    <Modal.Body className='p-6'>
                        <form onSubmit={handleSubmit}>
                            {/* Personal Information Section */}
                            <div className='mb-6'>
                                <h3 className='text-sm font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700'>Personal Information</h3>
                                <div className='grid grid-cols-2 gap-4'>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Date *</label>
                                        <DatePicker onChange={handleDateChange} format="YYYY-MM-DD" className='w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2' required/>
                                    </div>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Age *</label>
                                        <input type="number" name="age" value={formData.age} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2" placeholder="Enter age" required />
                                    </div>
                                </div>
                                <div className='grid grid-cols-2 gap-4 mt-4'>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Client Name *</label>
                                        <input type="text" name="client_name" value={formData.client_name} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2" placeholder="Enter full name" required />
                                    </div>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Gender *</label>
                                        <select name="gender" value={formData.gender} onChange={handleChange} className='w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2' required>
                                            <option value="">Select Gender</option>
                                            <option value="male">Male</option>
                                            <option value="female">Female</option>
                                            <option value="other">Other</option>
                                        </select>
                                    </div>
                                </div>
                                <div className='mt-4'>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Address *</label>
                                    <input type="text" name="address" value={formData.address} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2" placeholder="Enter residential address" required />
                                </div>
                            </div>

                            {/* Assistance Details Section */}
                            <div className='mb-6'>
                                <h3 className='text-sm font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700'>Assistance Details</h3>
                                <div className='grid grid-cols-2 gap-4'>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Purpose *</label>
                                        <select name="purpose" value={formData.purpose} onChange={handleChange} className='w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2' required>
                                            <option value="">Select Purpose</option>
                                            <option value="educational">Educational Assistance</option>
                                            <option value="cash_assistance">Cash Assistance</option>
                                            <option value="medical_assistance">Medical Assistance</option>
                                            <option value="burial_assistance">Burial Assistance</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Beneficiary *</label>
                                        <select name="beneficiary" value={formData.beneficiary} onChange={handleChange} className='w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2' required>
                                            <option value="">Select Beneficiary</option>
                                            <option value="himself">Himself</option>
                                            <option value="herself">Herself</option>
                                            <option value="parent">Parent</option>
                                        </select>
                                    </div>
                                </div>
                                <div className='grid grid-cols-2 gap-4 mt-4'>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Institution *</label>
                                        <select name="hospital_or_institutional" value={formData.hospital_or_institutional} onChange={handleChange} className='w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2' required>
                                            <option value="">Select Institution</option>
                                            <option value="cash_assistance">Cash Assistance</option>
                                            <option value="dswd">DSWD</option>
                                            <option value="ace">Ace Hospital</option>
                                            <option value="sabal">Sabal Hospital</option>
                                            <option value="polimedic">Polimedic</option>
                                            <option value="maria_reyna">Maria Reyna</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Contact Number *</label>
                                        <input type="tel" name="contact_number" value={formData.contact_number} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2" placeholder="09XX-XXX-XXXX" required />
                                    </div>
                                </div>
                            </div>

                            {/* Amount Section */}
                            <div className='mb-6'>
                                <h3 className='text-sm font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700'>Financial Information</h3>
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Amount *</label>
                                    <div className='relative'>
                                        <span className='absolute left-3 top-2.5 text-gray-600 dark:text-gray-400 font-semibold'>₱</span>
                                        <input type="number" name="amount" value={formData.amount} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-8 py-2" placeholder="0.00" required />
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className='flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700'>
                                <button type="button" onClick={() => setOpenCreateModal(false)} className="px-6 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200 font-medium">
                                    Cancel
                                </button>
                                <button type="submit" disabled={loading} className="px-6 py-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-all duration-200 font-medium flex items-center gap-2">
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
                                            <FaPlus /> Create Record
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </Modal.Body>
                </Modal>

                <Modal show={openViewModal} size='2xl' onClose={() => setOpenViewModal(false)}>
                    {/* Professional Modal Header */}
                    <div className='bg-gradient-to-r from-blue-500/10 to-blue-600/10 dark:from-blue-900/30 dark:to-blue-800/30 px-6 py-5 border-b border-blue-200/50 dark:border-blue-900/50 flex items-center gap-3'>
                        <div className='bg-gradient-to-br from-blue-500 to-blue-600 p-3 rounded-lg'>
                            <FaEye className='text-white text-lg' />
                        </div>
                        <div>
                            <h2 className='text-xl font-semibold text-gray-900 dark:text-white'>Record Details</h2>
                            <p className='text-sm text-gray-600 dark:text-gray-300'>Complete information about the resident</p>
                        </div>
                    </div>

                    <Modal.Body className='p-6'>
                        {selectedResident && (
                            <div className="space-y-6">
                                {/* Personal Information */}
                                <div>
                                    <h3 className='text-sm font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700'>Personal Information</h3>
                                    <div className='grid grid-cols-2 gap-4'>
                                        <div className='bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg'>
                                            <p className='text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide'>Date</p>
                                            <p className='text-sm font-semibold text-gray-900 dark:text-white mt-1'>{selectedResident.date}</p>
                                        </div>
                                        <div className='bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg'>
                                            <p className='text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide'>Age</p>
                                            <p className='text-sm font-semibold text-gray-900 dark:text-white mt-1'>{selectedResident.age} years</p>
                                        </div>
                                        <div className='bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg'>
                                            <p className='text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide'>Full Name</p>
                                            <p className='text-sm font-semibold text-gray-900 dark:text-white mt-1'>{selectedResident.client_name}</p>
                                        </div>
                                        <div className='bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg'>
                                            <p className='text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide'>Gender</p>
                                            <p className='text-sm font-semibold text-gray-900 dark:text-white mt-1'>
                                                <span className={`inline-block px-2 py-1 text-xs font-semibold rounded ${ selectedResident.gender === 'male' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200' : 'bg-pink-100 text-pink-700 dark:bg-pink-900 dark:text-pink-200'}`}>
                                                    {selectedResident.gender === "male" ? "Male" : selectedResident.gender === "female" ? "Female" : "Unknown"}
                                                </span>
                                            </p>
                                        </div>
                                    </div>
                                    <div className='bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg mt-3'>
                                        <p className='text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide'>Address</p>
                                        <p className='text-sm font-semibold text-gray-900 dark:text-white mt-1'>{selectedResident.address}</p>
                                    </div>
                                </div>

                                {/* Assistance Information */}
                                <div>
                                    <h3 className='text-sm font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700'>Assistance Details</h3>
                                    <div className='grid grid-cols-2 gap-4'>
                                        <div className='bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg'>
                                            <p className='text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide'>Purpose</p>
                                            <p className='text-sm font-semibold text-gray-900 dark:text-white mt-1'>
                                                <span className={`inline-block px-2 py-1 text-xs font-semibold rounded ${ selectedResident.purpose === 'cash_assistance' ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200' : selectedResident.purpose === 'medical_assistance' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-200' : selectedResident.purpose === 'burial_assistance' ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200' : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200'}`}>
                                                    {selectedResident.purpose === "educational" ? "Educational" : selectedResident.purpose === "cash_assistance" ? "Cash" : selectedResident.purpose === "medical_assistance" ? "Medical" : selectedResident.purpose === "burial_assistance" ? "Burial" : "Unknown"}
                                                </span>
                                            </p>
                                        </div>
                                        <div className='bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg'>
                                            <p className='text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide'>Beneficiary</p>
                                            <p className='text-sm font-semibold text-gray-900 dark:text-white mt-1'>
                                                {selectedResident.beneficiary === "himself" ? "Himself" : selectedResident.beneficiary === "herself" ? "Herself" : selectedResident.beneficiary === "parent" ? "Parent" : "Unknown"}
                                            </p>
                                        </div>
                                        <div className='bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg'>
                                            <p className='text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide'>Institution</p>
                                            <p className='text-sm font-semibold text-gray-900 dark:text-white mt-1'>
                                                {selectedResident.hospital_or_institutional === "cash_assistance" ? "Cash Assistance" : selectedResident.hospital_or_institutional === "dswd" ? "DSWD" : selectedResident.hospital_or_institutional === "polimedic" ? "Polimedic" : selectedResident.hospital_or_institutional === "ace" ? "Ace Hospital" : selectedResident.hospital_or_institutional === "sabal" ? "Sabal Hospital" : selectedResident.hospital_or_institutional === "maria_reyna" ? "Maria Reyna" : "Unknown"}
                                            </p>
                                        </div>
                                        <div className='bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg'>
                                            <p className='text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide'>Contact Number</p>
                                            <p className='text-sm font-semibold text-gray-900 dark:text-white mt-1'>{selectedResident.contact_number}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Amount Information */}
                                <div className='bg-gradient-to-r from-green-50 to-green-100/50 dark:from-green-900/20 dark:to-green-800/20 p-4 rounded-lg border border-green-200/50 dark:border-green-700/50'>
                                    <p className='text-xs font-medium text-green-600 dark:text-green-400 uppercase tracking-wide'>Total Assistance Amount</p>
                                    <p className='text-3xl font-bold text-green-700 dark:text-green-400 mt-2'>₱{formatNumber(Number(selectedResident.amount).toFixed(2))}</p>
                                </div>
                            </div>
                        )}
                    </Modal.Body>

                    {/* Modal Footer */}
                    <div className='px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-200 dark:border-gray-600 flex justify-end gap-3'>
                        <button onClick={() => setOpenViewModal(false)} className='px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200 font-medium'>
                            Close
                        </button>
                        <button onClick={() => handleEditClick(selectedResident)} className='px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg transition-all duration-200 font-medium flex items-center gap-2'>
                            <FaRegEdit className='text-sm' /> Edit Record
                        </button>
                    </div>
                </Modal>


                <Modal show={openEditModal} size='5xl' onClose={() => setOpenEditModal(false)}>
                    {/* Professional Modal Header */}
                    <div className='bg-gradient-to-r from-indigo-500/10 to-indigo-600/10 dark:from-indigo-900/30 dark:to-indigo-800/30 px-6 py-5 border-b border-indigo-200/50 dark:border-indigo-900/50 flex items-center gap-3'>
                        <div className='bg-gradient-to-br from-indigo-500 to-indigo-600 p-3 rounded-lg'>
                            <FaRegEdit className='text-white text-lg' />
                        </div>
                        <div>
                            <h2 className='text-xl font-semibold text-gray-900 dark:text-white'>Edit Record</h2>
                            <p className='text-sm text-gray-600 dark:text-gray-300'>Update the financial assistance entry information</p>
                        </div>
                    </div>

                    <Modal.Body className='p-6'>
                        <form onSubmit={handleUpdate}>
                            {/* Personal Information Section */}
                            <div className='mb-6'>
                                <h3 className='text-sm font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700'>Personal Information</h3>
                                <div className='grid grid-cols-2 gap-4'>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Client Name *</label>
                                        <input type="text" name="client_name" value={formData.client_name} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 px-3 py-2" required/>
                                    </div>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Age *</label>
                                        <input type="number" name="age" value={formData.age} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 px-3 py-2" />
                                    </div>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Gender *</label>
                                        <select name="gender" value={formData.gender} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 px-3 py-2" required>
                                            <option value="male">Male</option>
                                            <option value="female">Female</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Address *</label>
                                        <input type="text" name="address" value={formData.address} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 px-3 py-2" required/>
                                    </div>
                                </div>
                            </div>

                            {/* Assistance Details Section */}
                            <div className='mb-6'>
                                <h3 className='text-sm font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700'>Assistance Details</h3>
                                <div className='grid grid-cols-2 gap-4'>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Purpose *</label>
                                        <select name="purpose" value={formData.purpose} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 px-3 py-2" required>
                                            <option value="educational">Educational Assistance</option>
                                            <option value="cash_assistance">Cash Assistance</option>
                                            <option value="medical_assistance">Medical Assistance</option>
                                            <option value="burial_assistance">Burial Assistance</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Beneficiary *</label>
                                        <select name="beneficiary" value={formData.beneficiary} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 px-3 py-2" required>
                                            <option value="himself">Himself</option>
                                            <option value="herself">Herself</option>
                                            <option value="parent">Parent</option> 
                                        </select>
                                    </div>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Institution *</label>
                                        <select name="hospital_or_institutional" value={formData.hospital_or_institutional} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 px-3 py-2" required>
                                            <option value="cash_assistance">Cash Assistance</option>
                                            <option value="dswd">DSWD</option>
                                            <option value="ace">Ace Hospital</option>
                                            <option value="sabal">Sabal Hospital</option> 
                                            <option value="polimedic">Polimedic</option>
                                            <option value="maria_reyna">Maria Reyna</option> 
                                        </select>
                                    </div>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Contact # *</label>
                                        <input type="text" name="contact_number" value={formData.contact_number} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 px-3 py-2" required/>
                                    </div>
                                </div>
                            </div>

                            {/* Amount Section */}
                            <div className='mb-6'>
                                <h3 className='text-sm font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700'>Financial Information</h3>
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Amount *</label>
                                    <div className='relative'>
                                        <span className='absolute left-3 top-2.5 text-gray-600 dark:text-gray-400 font-semibold'>₱</span>
                                        <input type="number" name="amount" value={formData.amount} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 px-8 py-2" required/>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className='flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700'>
                                <button type="button" onClick={() => setOpenEditModal(false)} className="px-6 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200 font-medium">
                                    Cancel
                                </button>
                                <button type="submit" disabled={loading} className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-all duration-200 font-medium flex items-center gap-2">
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
                                            <FaRegEdit /> Update Record
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </Modal.Body>
                </Modal> 

                <Modal show={openImportModal} size='md' onClose={() => setOpenImportModal(false)}>
                    {/* Professional Modal Header */}
                    <div className='bg-gradient-to-r from-indigo-500/10 to-indigo-600/10 dark:from-indigo-900/30 dark:to-indigo-800/30 px-6 py-5 border-b border-indigo-200/50 dark:border-indigo-900/50 flex items-center gap-3'>
                        <div className='bg-gradient-to-br from-indigo-500 to-indigo-600 p-3 rounded-lg'>
                            <FiUpload className='text-white text-lg' />
                        </div>
                        <div>
                            <h2 className='text-xl font-semibold text-gray-900 dark:text-white'>Import Records</h2>
                            <p className='text-sm text-gray-600 dark:text-gray-300'>Upload XLSX or CSV file to import records</p>
                        </div>
                    </div>

                    <Modal.Body className='p-6'>
                        <div className="space-y-4">
                            <div>
                                <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3'>Select File *</label>
                                <div className='relative border-2 border-dashed border-indigo-300 dark:border-indigo-700 rounded-lg p-6 text-center hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20 transition-colors'>
                                    <input type="file" accept=".xlsx, .csv" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer" />
                                    <div className='flex flex-col items-center gap-2'>
                                        <FiUpload className='text-3xl text-indigo-600 dark:text-indigo-400' />
                                        <p className='text-sm font-medium text-gray-700 dark:text-gray-300'>
                                            {importFile ? importFile.name : 'Click to upload or drag and drop'}
                                        </p>
                                        <p className='text-xs text-gray-500 dark:text-gray-400'>
                                            XLSX or CSV files only
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {importFile && (
                                <div className='bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 p-3 rounded-lg'>
                                    <p className='text-sm text-green-700 dark:text-green-400'>✓ File selected: <span className='font-semibold'>{importFile.name}</span></p>
                                </div>
                            )}

                            <div className='bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 p-3 rounded-lg'>
                                <p className='text-xs text-blue-700 dark:text-blue-400'>
                                    ℹ Make sure your file contains the required columns: Date, Client Name, Age, Gender, Address, Purpose, Beneficiary, Institution, Contact Number, Amount
                                </p>
                            </div>
                        </div>
                    </Modal.Body>

                    <div className='px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-200 dark:border-gray-600 flex justify-end gap-3'>
                        <button type="button" onClick={() => setOpenImportModal(false)} className='px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200 font-medium'>
                            Cancel
                        </button>
                        <button onClick={handleImport} disabled={loading || !importFile} className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-all duration-200 font-medium flex items-center gap-2">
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
                                    <FiUpload /> Import File
                                </>
                            )}
                        </button>
                    </div>
                </Modal>

                <Modal show={openReportModal} size='4xl' onClose={() => setOpenReportModal(false)}>
                   
                    <div className='bg-gradient-to-r from-purple-500/10 to-purple-600/10 dark:from-purple-900/30 dark:to-purple-800/30 px-6 py-5 border-b border-purple-200/50 dark:border-purple-900/50 flex items-center gap-3'>
                        <div className='bg-gradient-to-br from-purple-500 to-purple-600 p-3 rounded-lg'>
                            <FaSync className='text-white text-lg' />
                        </div>
                        <div>
                            <h2 className='text-xl font-semibold text-gray-900 dark:text-white'>Financial Reports</h2>
                            <p className='text-sm text-gray-600 dark:text-gray-300'>View detailed financial assistance reports and analytics</p>
                        </div>
                    </div>

                    <Modal.Body className='p-6'>
                        <Financial_Assistance/>
                    </Modal.Body>

                    <div className='px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-200 dark:border-gray-600 flex justify-end'>
                        <button onClick={() => setOpenReportModal(false)} className='px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200 font-medium'>
                            Close
                        </button>
                    </div>
                </Modal>
            </div>
       </div>
     
  )
}

export default Record_List