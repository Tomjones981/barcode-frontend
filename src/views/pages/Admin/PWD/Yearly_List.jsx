 
import React, { useState, forwardRef, useEffect } from "react";
import { DatePicker, message } from 'antd';  
import axiosClient from '../../../../api/axiosClient'
import { useNavigate } from "react-router-dom";
import moment from "moment"
import { FiPlus } from "react-icons/fi";
import { Modal } from "flowbite-react";
import { FaFolderOpen } from "react-icons/fa"; 
import { FaEllipsisV } from "react-icons/fa";

const Yearly_List = () => { 
    const [loading, setLoading] = useState(false);


    const [year, setYear] = useState(null);
    const [years, setYears] = useState([]);

    useEffect(() => {
        fetchYears();
    }, []);

    const fetchYears = async () => {
        setLoading(true);
        try {
            const response = await axiosClient.get("/year-fetching");
            setYears(response.data);
        } catch (error) {
            console.error("Error fetching years:", error);
        }
        setLoading(false);
    };

    const handleDateChange = (date, dateString) => {
        setYear(dateString);
    };

    const [openCreateModal, setOpenCreateModal] = useState(false);
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!year) {
            message.error("Please select a year.");
            return;
        }

        try {
            const response = await axiosClient.post("/year-create", {
                year_date: year,
            });

            message.success(response.data.message);
            fetchYears(); 
            setYear(null);  
            setOpenCreateModal(false);
        } catch (err) {
            if (err.response && err.response.status === 409) {
                message.error("This year already exists.");
            } else {
                message.error("An error occurred while adding the year.");
            }
        }
    };

    const navigate = useNavigate();
    const handleView = (yearId) => {
        navigate(`/brgy-sectors/${yearId}`);
    };


    return ( 
        <div className="h-[21rem] p-5">
            <div className="max-h-[50rem] overflow-y-auto mt-1 w-full bg-white border border-gray-200 rounded-lg dark:bg-gray-800 dark:border-gray-700">
                {/* Header Section */}
                <div className="bg-blue-50 dark:bg-blue-900/20 border-b border-blue-200 dark:border-blue-800 p-6 rounded-t-lg">
                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                                📅 Yearly Records
                            </h1>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Manage and organize yearly PWD records</p>
                        </div>
                        <button type='button' onClick={() => setOpenCreateModal(true)} className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-md">
                            <FiPlus className="text-lg" />
                            Add Year  
                        </button>
                    </div>
                </div>
                
                {/* Filter Section */}
                <div className="p-6">
                
                <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mb-6'> 
                    <div className='md:col-span-2'> 
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">🔍 Filter</label>
                        <select name="" className='w-full bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent block p-3 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500 transition-all'>
                            <option value="" className=''>All Years</option> 
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">🔎 Search</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
                                <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 20">
                                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m19 19-4-4m0-7A7 7 0 1 1 1 8a7 7 0 0 1 14 0Z" />
                                </svg>
                            </div>
                            <input type="search" className="block w-full p-3 ps-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500 transition-all" placeholder="Search year" />
                        </div>
                    </div>
                </div>
                {/* Year Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {loading ? (
                        <>
                        {[...Array(4)].map((_, index) => (
                            <div key={index} className="bg-gray-100 dark:bg-gray-700 p-6 rounded-lg animate-pulse">
                                <div className="h-12 w-12 bg-gray-300 dark:bg-gray-600 rounded-lg mb-4"></div>
                                <div className="h-6 w-20 bg-gray-300 dark:bg-gray-600 rounded mb-4"></div>
                                <div className="h-10 w-full bg-gray-300 dark:bg-gray-600 rounded"></div>
                            </div>
                        ))}
                        </>
                    ) : years.length > 0 ? (
                        years.map((yearData, index) => (
                        <div
                            key={index}
                            className="bg-white dark:bg-gray-700 p-6 rounded-xl shadow-md hover:shadow-xl transition-all duration-200 border border-gray-100 dark:border-gray-600 group"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="text-3xl">📅</div>
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{yearData.year_date}</h3>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mb-4">Tap to manage records for this year</p>
                            <button
                                className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-sm group-hover:shadow-md"
                                onClick={() => handleView(yearData.id)}
                            >
                                <FaFolderOpen className="text-lg" />
                                Open Records
                            </button>
                        </div>
                        ))
                    ) : (
                        <div className="col-span-4 text-center py-12">
                            <p className="text-gray-600 dark:text-gray-400 text-lg">📭 No years available</p>
                            <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">Click "Add Year" to create your first yearly record</p>
                        </div>
                    )}
                </div>
                </div>


                {/* Create Modal */}
                <Modal show={openCreateModal} size='sm' onClose={() => setOpenCreateModal(false)}>
                    <Modal.Header className='border-b border-gray-200 dark:border-gray-700 bg-blue-50 dark:bg-blue-900/20 rounded-t-lg'>
                        <div>
                            <h1 className='font-bold text-lg text-gray-900 dark:text-white'>➕ Add New Year</h1>
                            <p className='text-sm text-gray-600 dark:text-gray-400 mt-1'>Create a new yearly record entry</p>
                        </div>
                    </Modal.Header>
                    <Modal.Body className='pt-8'>
                        <form onSubmit={handleSubmit}>
                            <div className="space-y-6">
                                <div>
                                    <label htmlFor="date" className="block text-sm font-bold text-gray-900 dark:text-white mb-3">📅 Year <span className='text-red-500 text-lg'>*</span></label>
                                    <DatePicker 
                                        onChange={handleDateChange} 
                                        picker="year" 
                                        className="w-full h-11 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all p-3"
                                        value={year ? moment(year, "YYYY") : null}
                                        placeholder="Select year"
                                    />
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
                                            Create Year
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </Modal.Body>
                </Modal>

            </div>
        </div> 
    );
};

export default Yearly_List;
