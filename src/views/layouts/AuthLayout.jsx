import React from "react";
import Logo from "../../assets/images/sti_cdo.webp"; 
import { Navigate, Outlet } from "react-router-dom";
import { Flowbite } from "flowbite-react";
import { useStateContext } from "../../context/ContextProvider";
import LoadingScreen from "../components/LoadingScreen";

const AuthLayout = () => {
  const { token, user, loading } = useStateContext();

  if (loading) {
    return <LoadingScreen />;
  }

  if (token) {
    if (user.user_type === "admin") {
      return <Navigate to="/admin/dashboard" />;
    } else if (user.user_type === "payroll") {
      return <Navigate to="/payroll/dashboard" />;
    } else if (user.user_type === "faculty") {
      return <Navigate to="/faculty/dashboard" />;
    }
  }

  return (
    <Flowbite>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-white flex items-center justify-center px-4 py-8">
        {/* Main Container */}
        <div className="w-full max-w-5xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Left Section - Branding */}
            <div className="flex flex-col items-center lg:items-start justify-center order-2 lg:order-1">
              <div className="text-center lg:text-left space-y-6">
                {/* Logo Section */}
                <div className="flex flex-col lg:flex-row items-center lg:items-start gap-4">
                  <img
                    src={Logo}
                    alt="BISMS Logo"
                    className="w-200 h-20 lg:w-240 lg:h-24 rounded-md shadow-lg object-cover hover:scale-105 transition-transform duration-300"
                  />
                  {/* <img
                    src={OpolLogo}
                    alt="Opol Logo"
                    className="w-20 h-20 lg:w-24 lg:h-24 rounded-full shadow-lg object-cover hover:scale-105 transition-transform duration-300"
                  /> */}
                </div>

                {/* Organization Info */}
                <div className="space-y-3">
                  <h1 className="text-3xl lg:text-4xl font-bold text-gray-900">
                    BISMS
                  </h1>
                  <p className="text-base lg:text-lg text-gray-600 leading-relaxed">
                    Barcode Inventory and Sales Management System (BISMS)
                  </p>
                  <p className="text-sm text-gray-500">
                    Cagayan de Oro City, Misamis Oriental
                  </p>
                </div>

                {/* Features */}  
                <div className="hidden lg:flex flex-col gap-4 pt-4">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-red-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 mt-1">
                      ✓
                    </div>
                    <p className="text-gray-700 text-sm">Secure and reliable authentication</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-red-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 mt-1">
                      ✓
                    </div>
                    <p className="text-gray-700 text-sm">Easy access to welfare services</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-red-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 mt-1">
                      ✓
                    </div>
                    <p className="text-gray-700 text-sm">24/7 system availability</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Section - Login Form */}
            <div className="order-1 lg:order-2">
              <div className="bg-white rounded-2xl shadow-xl p-8 lg:p-10">
                <Outlet />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Flowbite>
  );
};

export default AuthLayout;