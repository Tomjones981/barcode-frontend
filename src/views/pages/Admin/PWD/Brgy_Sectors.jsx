
import React, { useState, useEffect } from "react";
import axiosClient from "../../../../api/axiosClient";
import { useNavigate, useParams } from "react-router-dom";
import {FiPlus } from "react-icons/fi";
import { FaFolderOpen } from "react-icons/fa"; 
import { Modal  } from "flowbite-react";
import {message} from 'antd'
import ReplyAllIcon from '@mui/icons-material/ReplyAll';

const Brgy_Sectors = () => {
    const { yearId  } = useParams(); 
    const [errors, setErrors] = useState({});
    const [sectors, setSectors] = useState([]);
    const [yearDate, setYearDate] = useState("");
    const [loading, setLoading] = useState(false);



    useEffect(() => {
        if (yearId) {
            fetchSectors(yearId);
            fetchYearDate(yearId);
        }
    }, [yearId]);

    const fetchSectors = async (yearId) => {
        setLoading(true);
        try {
            const response = await axiosClient.get(`/brgy-sectors/${yearId}`);
            setSectors(response.data);
        } catch (error) {
            console.error("Error fetching sectors:", error);
        }
        setLoading(false);
    };

    const fetchYearDate = async (yearId) => {
        try {
            const response = await axiosClient.get(`/brgy-sectors/years/${yearId}`);  
            setYearDate(response.data.year_date);
        } catch (error) {
            console.error("Error fetching year date:", error);
        }
    };

    const [openCreateModal, setOpenCreateModal] = useState(false);
    const [formData, setFormData] = useState({
            sector_name: '',
    });
    
    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});  
    
        try {
            const response = await axiosClient.post('/brgy-sectors-create', {
                year_id: yearId,
                ...formData
            });
    
            console.log("Success:", response.data);
            message.success("Successfully Created");
     
            setFormData({ sector_name: "" });
            fetchSectors(yearId);
     
            setOpenCreateModal(false);
        } catch (error) {
            if (error.response) {
                if (error.response.status === 422) { 
                    setErrors(error.response.data.errors);
                    if (error.response.data.errors?.sector_name?.includes("Sector name already exists.")) {
                        message.error("Sector name already exists.");
                    }
                } else if (error.response.status === 409) { 
                    message.error(error.response.data.message);
                } else {
                    console.error("Error Creating sector info:", error);
                    message.error("Error Creating Info.");
                }
            } else {
                console.error("Unexpected Error:", error);
                message.error("Something went wrong.");
            }
        }
    };
    
    
    

    const navigate = useNavigate();
    const handleView = (sectorId) => {
        navigate(`/brgy-sectors/sub-category/${sectorId}`);
    };

    return ( 
        <div className="p-5">
            <div className="mt-1 w-full bg-white border border-gray-200 rounded-lg dark:bg-gray-800 dark:border-gray-700">
                {/* Header Section */}
                <div className="bg-blue-50 dark:bg-blue-900/20 border-b border-blue-200 dark:border-blue-800 p-6 rounded-t-lg">
                    <div className="flex justify-between items-start gap-4">
                        <button 
                            onClick={() => navigate(-1)} 
                            className="flex items-center gap-2 px-4 py-2.5 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg font-semibold transition-all duration-200"
                        >
                            <ReplyAllIcon className='text-xl' /> 
                            Back
                        </button>
                        <div className="flex-1">
                            <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
                                🏘️ Sector Management
                            </h1>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                                Year: <span className="font-semibold text-blue-600 dark:text-blue-400">{yearDate || "Loading..."}</span>
                            </p>
                        </div>
                        <button 
                            onClick={() => setOpenCreateModal(true)} 
                            type='button' 
                            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all duration-200 shadow-md"
                        >
                            <FiPlus className="text-lg" />
                            Add Sector  
                        </button>
                    </div>
                </div>

                {/* Content Section */}
                <div className="p-6">
                    {loading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {[...Array(3)].map((_, index) => (
                                <div key={index} className="bg-gray-100 dark:bg-gray-700 p-5 rounded-lg animate-pulse">
                                    <div className="h-6 w-40 bg-gray-300 dark:bg-gray-600 rounded mb-4"></div>
                                    <div className="h-10 w-full bg-gray-300 dark:bg-gray-600 rounded"></div>
                                </div>
                            ))}
                        </div>
                    ) : sectors.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {sectors.map((sector) => (
                                <div 
                                    key={sector.id} 
                                    className="bg-white dark:bg-gray-700 p-5 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 border border-gray-100 dark:border-gray-600 group"
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="text-xl">📁</div>
                                    </div>
                                    <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-3">{sector.sector_name}</h3>
                                    <button
                                        onClick={() => handleView(sector.id)}
                                        className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-all duration-200 flex items-center justify-center gap-2 shadow-sm group-hover:shadow-md text-sm"
                                    >
                                        <FaFolderOpen className="text-base" />
                                        View Details
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <p className="text-gray-600 dark:text-gray-400 text-lg">📭 No sectors available for this year</p>
                            <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">Click "Add Sector" to create your first sector</p>
                        </div>
                    )}
                </div>

                {/* Create Modal */}
                <Modal show={openCreateModal} size='sm' onClose={() => setOpenCreateModal(false)}>
                    <Modal.Header className='border-b border-gray-200 dark:border-gray-700 bg-blue-50 dark:bg-blue-900/20 rounded-t-lg'>
                        <div>
                            <h1 className='font-semibold text-base text-gray-900 dark:text-white'>➕ Add New Sector</h1>
                            <p className='text-xs text-gray-600 dark:text-gray-400 mt-1'>Create a new sector for this year</p>
                        </div>
                    </Modal.Header>
                    
                    <Modal.Body className='pt-8'>
                        <form onSubmit={handleSubmit}>
                            <div className="space-y-6">
                                <div>
                                    <label htmlFor="sector_name" className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">
                                        📁 Sector Name <span className='text-red-500'>*</span>
                                    </label>
                                    <input 
                                        type="text" 
                                        name="sector_name" 
                                        value={formData.sector_name} 
                                        onChange={handleInputChange} 
                                        className="w-full h-11 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all p-3" 
                                        placeholder="Enter sector name"
                                        required
                                    />
                                    {errors.sector_name && (
                                        <p className="text-red-500 text-sm mt-2">{errors.sector_name[0]}</p>
                                    )}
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
                                            Create Sector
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

export default Brgy_Sectors;
