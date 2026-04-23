import Swal from "sweetalert2";
import React, { useState } from "react";
import { BeatLoader } from "react-spinners";
import axiosClient from "../../api/axiosClient";
import MailIcon from '@mui/icons-material/Mail';
import FolderIcon from '@mui/icons-material/Folder';
import Logo from "../../assets/images/sti_cdo.webp";
import Logo2 from "../../assets/images/opol_mswd_logo.png";
import AdminLogo from '../../assets/images/adminMalyn.jpg'
import AdminLogo2 from '../../assets/images/admin2.png'
import DashboardIcon from '@mui/icons-material/Dashboard';
import {  HiChartPie  } from "react-icons/hi"; 
import { useStateContext } from "../../context/ContextProvider";
import { NavLink, Navigate, Outlet, useNavigate, useLocation } from "react-router-dom";
import { Menu, Logout as LogoutIcon, PieChartOutlined, Assignment, ExpandLess, ExpandMore, ShoppingBagOutlined, DashboardOutlined, GroupOutlined, ChevronRight, VerifiedUserRounded, Apartment, MeetingRoom, CalendarToday, Class, HowToReg, School, LibraryBooks, LocalOfferOutlined, PointOfSale } from "@mui/icons-material";
import { Avatar, DarkThemeToggle, Flowbite, } from "flowbite-react"; import LoadingScreen from "../components/LoadingScreen";
import { FaUsers, FaRegCalendarCheck, FaChalkboardTeacher, FaHandHoldingUsd, FaProjectDiagram } from "react-icons/fa";
import { Card, Typography, List, ListItem, ListItemPrefix, ListItemSuffix, Chip, Accordion, AccordionHeader, AccordionBody, Alert } from "@material-tailwind/react";
import {  FileText, Accessibility, AccessibilityIcon, ChevronDown} from "lucide-react";
import FolderCopyRoundedIcon from '@mui/icons-material/FolderCopyRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import NotificationsActiveOutlinedIcon from '@mui/icons-material/NotificationsActiveOutlined';
const DefaultLayout = () => {
    const { user, token, setUser, setToken, loading } = useStateContext();
      const [loadingLogout, setLoadingLogout] = useState(false);
      const [activeItem, setActiveItem] = useState("");
      const [profileDropdown, setProfileDropdown] = useState(false);
      const [sidebarState, setSidebarState] = useState({
        departmentOpen: false,
        facultyOpen: false,
        scheduleOpen: false,
        attendanceOpen: false,
        workloadOpen: false,
        degreeOpen: false,
        payrollOpen: false,
        calculationsOpen: false,
      }); 
  const navigate = useNavigate();
  const location = useLocation();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const [open, setOpen] = React.useState(0); 
  const handleOpen = (value) => {
    setOpen(open === value ? 0 : value);
  };
  
  const onLogout = async (ev) => {
    ev.preventDefault();
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You will be logged out!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, logout!",
    });

    if (!result.isConfirmed) return;

    try {
      await axiosClient.post("/logout");
      localStorage.removeItem("token");
      Swal.fire("Logged out!", "You have been successfully logged out.", "success").then(() => {
        navigate("/login");
        window.location.reload();
      });
    } catch (error) {
      Swal.fire("Logout failed!", "Please try again.", "error");
    }
  };

  const renderAdminSidebar = () => (
    <>
      <div className={`fixed inset-y-0 left-0 z-40 w-60 bg-gradient-to-b from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 text-gray-800 dark:text-gray-200 transform transition-all duration-300 ease-in-out border-r border-gray-200 dark:border-gray-700   ${isSidebarOpen ? "translate-x-0" : "-translate-x-64"} md:translate-x-0 flex flex-col`}>
        <div className="p-4 flex items-center justify-between border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <img src={Logo} alt="STI Logo" className="h-10 w-10 rounded-lg   object-cover" />
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-gray-900 dark:text-white">BISMS</span>
              <span className="text-xs text-gray-500 dark:text-gray-400">Inventory System</span>
            </div>
          </div>
          <button onClick={toggleSidebar} className="md:hidden p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors">
            <Menu className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <List className="p-2">
            <NavLink to="/admin/dashboard" className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal transition-colors ${isActive ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
              <DashboardIcon className="w-5 h-5" />
              Dashboard
            </NavLink>

            <NavLink to="/admin/user-management" className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal transition-colors ${isActive ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
              <FaUsers className="w-5 h-5" />
              User Management
            </NavLink>

            <NavLink to="/admin/category" className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal transition-colors ${isActive ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
              <LocalOfferOutlined className="w-5 h-5" />
              Category
            </NavLink>

            <NavLink to="/admin/inventory" className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal transition-colors ${isActive ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
              <FolderCopyRoundedIcon className="w-5 h-5" />
              Inventory
            </NavLink>

            <NavLink to="/admin/purchases" className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal transition-colors ${isActive ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
              <ShoppingBagOutlined className="w-5 h-5" />
              Purchases
            </NavLink>

            <NavLink to="/admin/pos" className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal transition-colors ${isActive ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
              <PointOfSale className="w-5 h-5" />
              Point of Sale
            </NavLink>
 

            <NavLink to="/admin/payments" className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal transition-colors ${isActive ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
              <FaHandHoldingUsd className="w-5 h-5" />
              Payments
            </NavLink>
 
            <NavLink to="/admin/reports" className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal transition-colors ${isActive ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
              <FileText className="w-5 h-5" />
              Reports
            </NavLink>

            <NavLink to="/admin/settings" className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal transition-colors ${isActive ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
              <SettingsRoundedIcon className="w-5 h-5" />
              Settings
            </NavLink>
          </List>
        </div>

        <div className="p-1 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onLogout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-lg font-medium text-sm text-gray-700 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 transition-all duration-200"
          >
            <LogoutIcon className="w-5 h-5" />
            Logout
          </button>
        </div>
      </div>
    </>
  ); 
  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-50 via-gray-50 to-gray-100 dark:from-gray-900 dark:via-gray-900 dark:to-gray-950"> 
 
      <div className="flex-1 flex flex-col"> 
        <header className="fixed w-full top-0 z-30 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md   border-b border-gray-200 dark:border-gray-700 flex justify-between items-center px-4 py-2">
          <div className="flex items-center gap-4 flex-1">
            <button onClick={toggleSidebar} className="md:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-700 dark:text-gray-200">
              <Menu className="w-6 h-6" />
            </button>
            <div className="hidden sm:flex flex-col">
              {/* <h1 className="text-lg font-semibold text-gray-900 dark:text-white">BISMS</h1> */}
              {/* <p className="text-xs text-gray-500 dark:text-gray-400">Barcode Inventory Sales Management System</p> */}
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Search Bar */}
            <div className="hidden lg:flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors focus-within:ring-2 focus-within:ring-blue-500">
              <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input type="text" placeholder="Search..." className="bg-transparent outline-none text-sm w-48 text-gray-700 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400" />
            </div>

            {/* Notifications */}
            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-600 dark:text-gray-300 relative group">
              <NotificationsActiveOutlinedIcon className="w-6 h-6" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-600 rounded-full animate-pulse"></span>
              <div className="absolute right-0 top-12 bg-white dark:bg-gray-800 rounded-lg   min-w-max opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 border border-gray-200 dark:border-gray-700 z-50">
                <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">Notifications</p>
                </div>
                <div className="max-w-xs max-h-64 overflow-y-auto">
                  <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">New Record Added</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">2 minutes ago</p>
                  </div>
                  <div className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">System Update</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">1 hour ago</p>
                  </div>
                </div>
                <a href="#" className="block px-4 py-2 text-center text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 border-t border-gray-200 dark:border-gray-700 font-medium transition-colors">
                  View All
                </a>
              </div>
            </button>

            <DarkThemeToggle
              className="transform scale-100 hover:scale-110 transition-transform duration-300"
            />

            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-600 dark:text-gray-300 group" title="Settings">
              <SettingsRoundedIcon className="w-6 h-6 group-hover:rotate-90 transition-transform duration-300" />
            </button>

            <div className="relative group">
              <button onClick={() => setProfileDropdown(!profileDropdown)} className="p-1 rounded-full hover:ring-2 hover:ring-red-600 hover:ring-offset-2 dark:hover:ring-offset-gray-800 transition-all transform hover:scale-105 flex items-center gap-2">
                <img src={AdminLogo} alt="Profile" className="h-10 w-10 rounded-full object-cover border-2 border-gray-200 dark:border-gray-700  " />
                <ChevronDown className={`w-4 h-4 text-gray-600 dark:text-gray-300 hidden sm:block transition-transform duration-200 ${profileDropdown ? 'rotate-180' : ''}`} />
              </button>

              {profileDropdown && (
                <div className="absolute right-0 top-12 bg-white dark:bg-gray-800 rounded-lg   min-w-max opacity-100 visible border border-gray-200 dark:border-gray-700 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center gap-3">
                    <img src={AdminLogo} alt="Profile" className="h-10 w-10 rounded-full object-cover" />
                    <div>
                      <p className="text-sm font-bold text-gray-900 dark:text-white">{user?.name || 'Administrator'}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{user?.user_type || 'Admin'}</p>
                    </div>
                  </div>
                  <nav className="py-2 space-y-1">
                    <a href="/admin/profile" className="flex items-center gap-2 px-5 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                      My Profile
                    </a>
                    <a href="/admin/profile" className="flex items-center gap-2 px-5 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /></svg>
                      Settings
                    </a>
                    <button onClick={onLogout} className=" w-full text-left flex items-center gap-2 px-5 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors font-medium border-t border-gray-200 dark:border-gray-700 mt-1 pt-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                      Logout
                    </button>
                  </nav>
                </div>
              )}
            </div>
          </div>
        </header>
        {user?.user_type === "admin" 
        ? renderAdminSidebar() 
        : user?.user_type === "faculty" 
          ? renderStaffSidebar() 
          : user?.user_type === "student" 
            ? renderStaffSidebar() 
            : null  }
        <main className="lg:ml-64 md:ml-64 mt-20 pb-8 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-950 overflow-y-auto flex-1">
          <div className="  max-w-8xl mx-auto space-y-6 mt-10 ml-[-1rem]">  
            <Outlet /> 
          </div>
        </main>    
      </div>
    </div>
  );
};

export default DefaultLayout;