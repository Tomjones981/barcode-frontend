import React, { useState, useEffect } from 'react'
import { BeatLoader } from 'react-spinners'  
import { DatePicker, Space } from 'antd';
import { AiOutlineEye, AiOutlineEdit, AiOutlineDelete } from 'react-icons/ai';
import { Button,  Modal, ModalHeader } from 'flowbite-react'; 
import {  message, Pagination } from 'antd'; 
import { FaEye, FaRegEdit, FaPlus, FaSync, FaFilter } from "react-icons/fa";
import { FiUpload, FiDownload } from "react-icons/fi";
import axiosClient from '../../../api/axiosClient'; 
import dayjs from "dayjs";
import Export_User from './Export_User';
const formatNumber = (number) => {
    return new Intl.NumberFormat().format(number);
};
 
const SkeletonRow = () => (
    <tr className="animate-pulse">
        <td className="px-6 py-4">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-8"></div>
        </td>
        <td className="px-6 py-4">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
        </td>
        <td className="px-6 py-4">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-40"></div>
        </td>
        <td className="px-6 py-4">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
        </td>
        <td className="px-6 py-4">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-12"></div>
        </td>
        <td className="px-6 py-4">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
        </td>
        <td className="px-6 py-4">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
        </td>
        <td className="px-6 py-4 text-right">
            <div className="flex justify-end space-x-2">
                <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-12"></div>
                <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
            </div>
        </td>
    </tr>
);


const User_index = () => {
    const [loading, setLoading] = useState(true);
    const [users, setUsers] = useState([]);
    const [openCreateModal, setOpenCreateModal] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value});
    };
     const handleDateChange = (date, dateString) => {
        setFormData({ ...formData, birthdate: dateString });
    };
    const [formData, setFormData] = useState({
        email: "",
        password: "",
        user_type:"",
        first_name: "",
        middle_name: "",
        last_name: "",
        birthdate: "",
        gender: "",
        address: "",
        phone_number: ""
    }); 
    const handleOpenCreateModal = () => {
        setFormData({
            email: "",
            password: "",
            user_type:"",
            first_name: "",
            middle_name: "",
            last_name: "",
            birthdate: "",
            gender: "",
            address: "",
            phone_number: ""
        });
        setOpenCreateModal(true);
    };
    useEffect(() => {
            fetchUsers();
        }, []);
    
    const fetchUsers = async () => {
            try {
                const response = await axiosClient.get("/admin-fetch-users");
                setUsers(response.data);
            } catch (error) {
                console.error("Error fetching user data:", error);
            } finally {
                setLoading(false);
            }
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await axiosClient.post("/admin-create-user", formData, {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("access_token")}`
                }
            });

            console.log("User record created:", response.data);
            message.success("User Created successfully!");
            setOpenCreateModal(false);  
            setFormData({  
                email: "",
                password: "",
                user_type:"",
                first_name: "",
                middle_name: "",
                last_name: "",
                birthdate: "",
                gender: "",
                address: "",
                phone_number: ""
            });
            fetchUsers();
        } catch (error) {
            console.error("Error creating user record:", error.response?.data);
            message.error("Failed to create user!");
        } finally {
            setLoading(false);
        }
    };

    const [searchTerm, setSearchTerm] = useState("");
    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
    };
     
    const  [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const filteredUsers = users.filter((u) =>
    `${u.first_name} ${u.middle_name} ${u.last_name} ${u.email} ${u.user_type}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    );
    const paginatedUsers = filteredUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const handlePageChange = (page, pageSize) => {
        setCurrentPage(page);
        setPageSize(pageSize);
    };


    const [openEditModal, setOpenEditModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const handleOpenEditModal = (user) => {
        setSelectedUser(user);
        setFormData({ 
            email: user.email,
            password: user.password,
            user_type: user.user_type,
            first_name: user.first_name,
            middle_name: user.middle_name,
            last_name: user.last_name,
            birthdate: user.birthdate,
            gender: user.gender,
            address: user.address,
            phone_number: user.phone_number
        });
        setOpenEditModal(true);
    };

    const handleUpdate = async (e) => {
            e.preventDefault();
            setLoading(true);
        
            try {
                const response = await axiosClient.put(`/admin-update-user/${selectedUser.id}`, formData, {
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("access_token")}`
                    }
                });
        
                message.success("Record updated successfully!");
                setOpenEditModal(false);
                fetchUsers();
            } catch (error) {
                console.error("Error updating user record:", error.response?.data);
                message.error("Failed to update record!");
            } finally {
                setLoading(false);
            }
        };
     
    
    
  return (
     <div className="max-w-7xl mx-auto">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Users</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Manage your user list — add, edit, or archive users.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* <button type='button' className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
            <FiDownload className="w-4 h-4" />
            Export
          </button> */}
          <Export_User />
          <button type='button' className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
            <FiUpload className="w-4 h-4" />
            Import
          </button>
          <button
            onClick={() => handleOpenCreateModal(true)} type='button'
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <span className="font-medium">+ Create user</span>
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 shadow-sm rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2 w-full md:w-1/2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Search</span>
            <input type='search'
              value={searchTerm}
                onChange={handleSearchChange}
              placeholder="Search users..."
              className="flex-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm text-gray-800 dark:text-gray-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  #
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Gender
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Date of Birth
                </th>
                {/* <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Address
                </th> */}
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Created
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {loading ? (
                        // Show skeleton rows while loading
                        Array.from({ length: pageSize }, (_, i) => (
                            <SkeletonRow key={`skeleton-${i}`} />
                        ))
                    ) : paginatedUsers.length > 0 ? (
                        paginatedUsers.map((u, i) => (
                            <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-900">
                                <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">{(currentPage - 1) * pageSize + i + 1} </td>
                                <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-gray-100">
                                    {u.first_name}    {u.middle_name} {u.last_name}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                                   {u.email}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                                    {u.user_type}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                                    {u.gender}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                                {new Date(u.birthdate).toLocaleDateString(undefined, {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                })}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                                {new Date(u.created_at).toLocaleDateString(undefined, {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                })}
                                </td>
                                <td className="px-6 py-4 text-right text-sm font-medium space-x-2">
                                <button onClick={() => handleOpenEditModal(u)}
                                    className="inline-flex items-center px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                                >
                                    Edit
                                </button>
                                <button
                                    className="inline-flex items-center px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900 transition"
                                >
                                    Archive
                                </button>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="8" className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                                No users found
                            </td>
                        </tr>
                    )}
            </tbody>
          </table>
        </div>  
            <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-200 dark:border-gray-600 flex justify-between items-center">
                        <div className='text-sm text-gray-600 dark:text-gray-300'>
                            Showing <span className='font-semibold text-gray-900 dark:text-white'>{(currentPage - 1) * pageSize + 1}</span> to <span className='font-semibold text-gray-900 dark:text-white'>{Math.min(currentPage * pageSize, filteredUsers.length)}</span> of <span className='font-semibold text-gray-900 dark:text-white'>{filteredUsers.length}</span> records
                        </div>
                        <Pagination
                            current={currentPage}
                            pageSize={pageSize}
                            total={filteredUsers.length}
                            onChange={handlePageChange}
                            showSizeChanger
                            pageSizeOptions={['5', '10', '20', '50', '100']}
                            className='flex justify-end'
                        />
            </div>
      </div>

      <Modal show={openCreateModal}  onClose={() => setOpenCreateModal(false)}>
        <Modal.Header>
            <div>
                <div>
                    <h2 className='text-xl font-semibold text-gray-900 dark:text-white'>Create New Record</h2>
                    <p className='text-sm text-gray-600 dark:text-gray-300'>Add a new user entry to the system</p>
                </div>          
            </div>
        </Modal.Header>
        <Modal.Body className='p-6'>
            <div>
                <form onSubmit={handleSubmit}>
                    <div className='mb-6'>
                        <h3 className='text-sm font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700'>Account Information</h3>
                            <div className='grid grid-cols-1 gap-4'>
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Email</label>
                                    <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2" placeholder="Enter email" required />
                                </div>
                               
                            </div>
                              <div className='grid grid-cols-2 gap-4 mt-4'>
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Password</label>
                                    <input type="password" name="password" value={formData.password} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2" placeholder="Enter password" required />                                   
                                </div> 
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>User Type</label>
                                    <select type="text" name="user_type" value={formData.user_type} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2" placeholder="Enter user type" required>
                                        <option value="">Select User Type</option>
                                        <option value="admin">Admin</option>
                                        {/* <option value="user">User</option> */}
                                        <option value="staff">Staff</option>
                                        <option value="employee">Employee</option>
                                    </select>
                                </div>
                              </div>

                        <h3 className='mt-10 text-sm font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700'>Personal Information</h3>
                            <div className='grid grid-cols-3 gap-4 mt-4'>
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>First Name</label>
                                    <input type="text" name="first_name" value={formData.first_name} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2" placeholder="Enter first name" required />
                                </div>
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Middle Name</label>
                                    <input type="text" name="middle_name" value={formData.middle_name} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2" placeholder="Enter middle name"  />
                                </div>
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Last Name</label>
                                    <input type="text" name="last_name" value={formData.last_name} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2" placeholder="Enter last name" required />
                                </div>
                            </div>

                            <div className='grid grid-cols-2 gap-4 mt-4'>
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Gender</label>
                                    <select type="text" name="gender" value={formData.gender} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2" placeholder="Enter gender" required>
                                        <option value="">Select Gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Date of Birth</label>
                                 <DatePicker onChange={handleDateChange} format="YYYY-MM-DD" className='w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2' required/>
                                </div>
                            </div>

                            
                            
                        <h3 className='mt-10 text-sm font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700'>Contact Information</h3>
                            <div className='grid grid-cols-1 gap-4 mt-4'> 
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Phone Number</label>
                                    <input  type="text"  name="phone_number" min="1" max="120"  value={formData.phone_number} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2" placeholder="Enter phone number" required />
                                </div>
                                 <div>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Address</label>
                                    <textarea type="text" name="address" rows="3" value={formData.address} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2" placeholder="Enter address" required />
                                </div>
                            </div>


                            {/* Action Buttons */}
                            <div className='flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700'>
                                <button type="button" onClick={() => setOpenCreateModal(false)} className="px-6 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200 font-medium">
                                    Cancel
                                </button>
                                <button type="submit" disabled={loading} className="w-full sm:w-auto inline-flex justify-center items-center px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition disabled:opacity-50">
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
                    </div>
                </form>
            </div>
        </Modal.Body>
      </Modal>

      <Modal show={openEditModal}  onClose={() => setOpenEditModal(false)}>
        <Modal.Header>
            <div>
                <div>
                    <h2 className='text-xl font-semibold text-gray-900 dark:text-white'>Update Record</h2>
                    <p className='text-sm text-gray-600 dark:text-gray-300'>Modify an existing user entry in the system</p>
                </div>          
            </div>
        </Modal.Header>
          <Modal.Body className='p-6'>
            <div>
                <form  onSubmit={handleUpdate}>
                    <div className='mb-6'>
                        <h3 className='text-sm font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700'>Account Information</h3>
                            <div className='grid grid-cols-1 gap-4'>
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Email</label>
                                    <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2" placeholder="Enter email" required />
                                </div>
                               
                            </div>
                              <div className='grid grid-cols-2 gap-4 mt-4'>
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Password</label>
                                    <input type="password" name="password" value={formData.password} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2" placeholder="Enter password"  />                                   
                                </div> 
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>User Type</label>
                                    <select type="text" name="user_type" value={formData.user_type} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2" placeholder="Enter user type" required>
                                        <option value="">Select User Type</option>
                                        <option value="admin">Admin</option>
                                        {/* <option value="user">User</option> */}
                                        <option value="staff">Staff</option>
                                        <option value="employee">Employee</option>
                                    </select>
                                </div>
                              </div>

                        <h3 className='mt-10 text-sm font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700'>Personal Information</h3>
                            <div className='grid grid-cols-3 gap-4 mt-4'>
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>First Name</label>
                                    <input type="text" name="first_name" value={formData.first_name} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2" placeholder="Enter first name" required />
                                </div>
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Middle Name</label>
                                    <input type="text" name="middle_name" value={formData.middle_name} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2" placeholder="Enter middle name"  />
                                </div>
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Last Name</label>
                                    <input type="text" name="last_name" value={formData.last_name} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2" placeholder="Enter last name" required />
                                </div>
                            </div>

                            <div className='grid grid-cols-2 gap-4 mt-4'>
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Gender</label>
                                    <select type="text" name="gender" value={formData.gender} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2" placeholder="Enter gender" required>
                                        <option value="">Select Gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Date of Birth</label>
                                 <DatePicker value={formData.birthdate ? dayjs(formData.birthdate) : null}  onChange={handleDateChange} format="YYYY-MM-DD" className='w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2' required/>
                                </div>
                            </div>

                            
                            
                        <h3 className='mt-10 text-sm font-semibold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700'>Contact Information</h3>
                            <div className='grid grid-cols-1 gap-4 mt-4'> 
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Phone Number</label>
                                    <input  type="text"  name="phone_number" min="1" max="120"  value={formData.phone_number} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2" placeholder="Enter phone number" required />
                                </div>
                                 <div>
                                    <label className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>Address</label>
                                    <textarea type="text" name="address" rows="3" value={formData.address} onChange={handleChange} className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 px-3 py-2" placeholder="Enter address" required />
                                </div>
                            </div>


                            {/* Action Buttons */}
                            <div className='flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700'>
                                <button type="button" onClick={() => setOpenCreateModal(false)} className="px-6 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200 font-medium">
                                    Cancel
                                </button>
                                <button type="submit" disabled={loading} className="w-full sm:w-auto inline-flex justify-center items-center px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition disabled:opacity-50">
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
                    </div>
                </form>
            </div>
        </Modal.Body>
      </Modal>
 
    </div>
  )
}

export default User_index
