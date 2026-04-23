import React from 'react'
import axiosClient from '../../../api/axiosClient'

import { FiUpload, FiDownload } from "react-icons/fi";
const exportAccounts = async () => {
    try {
        const response = await axiosClient.get("/admin-export-users", {
            responseType: "blob",
        });

        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", "users.xlsx");
        document.body.appendChild(link);
        link.click();
    } catch (error) {
        console.error(error);
    }
};


const Export_User = () => {
  return (
    <div>
      <button onClick={exportAccounts} type='button' className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                  <FiDownload className="w-4 h-4" />
                  Export
                </button>
    </div>
  )
}

export default Export_User
