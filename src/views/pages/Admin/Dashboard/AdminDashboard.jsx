import React, { useState, useEffect } from 'react';
import {
  Card,
  CardBody,
  Typography,
  CardHeader,
  IconButton,
} from "@material-tailwind/react";
import {
  UsersIcon,
  BuildingStorefrontIcon,
  CubeIcon,
  ChartBarIcon,
  ArrowUpIcon,
  ArrowDownIcon,
} from "@heroicons/react/24/outline";
import axiosClient from "../../../../api/axiosClient";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    suppliers: { count: 0, change: 0, changeType: 'increase' },
    employees: { count: 0, change: 0, changeType: 'increase' },
    products: { count: 0, change: 0, changeType: 'increase' },
    sales: { count: 0, change: 0, changeType: 'increase' },
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real application, you would fetch data from your API
    // For now, using dummy data
    const fetchStats = async () => {
      try {
        // Simulate API call
        setTimeout(() => {
          setStats({
            suppliers: { count: 45, change: 12, changeType: 'increase' },
            employees: { count: 23, change: 5, changeType: 'increase' },
            products: { count: 1287, change: -3, changeType: 'decrease' },
            sales: { count: 15420, change: 8, changeType: 'increase' },
          });
          setLoading(false);
        }, 1000);
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const StatCard = ({ title, value, change, changeType, icon: Icon, color }) => (
    <Card className="transition-all duration-300 hover:shadow-lg hover:scale-105 dark:bg-gray-800 dark:border-gray-700">
      <CardBody className="p-6 dark:bg-gray-800">
        <div className="flex items-center justify-between">
          <div>
            <Typography variant="h6" color="blue-gray" className="mb-2 dark:text-white">
              {title}
            </Typography>
            <Typography variant="h3" color="blue-gray" className="font-bold dark:text-white">
              {loading ? '...' : value.toLocaleString()}
            </Typography>
            {!loading && (
              <div className="flex items-center mt-2">
                {changeType === 'increase' ? (
                  <ArrowUpIcon className="w-4 h-4 text-green-500 mr-1" />
                ) : (
                  <ArrowDownIcon className="w-4 h-4 text-red-500 mr-1" />
                )}
                <Typography
                  variant="small"
                  color={changeType === 'increase' ? 'green' : 'red'}
                  className="font-medium dark:text-gray-300"
                >
                  {Math.abs(change)}% from last month
                </Typography>
              </div>
            )}
          </div>
          <div className={`p-3 rounded-full ${color}`}>
            <Icon className="w-8 h-8 text-white" />
          </div>
        </div>
      </CardBody>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Typography variant="h4" color="blue-gray" className="font-bold dark:text-white">
            Dashboard Overview
          </Typography>
          <Typography variant="lead" color="gray" className="dark:text-gray-300">
            Keep track of inventory health, sales, and quick actions from a unified admin view.
          </Typography>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <button className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700">
            <ChartBarIcon className="w-4 h-4" /> View Sales Report
          </button>
          <button className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700">
            <BuildingStorefrontIcon className="w-4 h-4" /> New Supplier
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard
          title="Total Suppliers"
          value={stats.suppliers.count}
          change={stats.suppliers.change}
          changeType={stats.suppliers.changeType}
          icon={BuildingStorefrontIcon}
          color="bg-blue-500"
        />
        <StatCard
          title="Total Employees"
          value={stats.employees.count}
          change={stats.employees.change}
          changeType={stats.employees.changeType}
          icon={UsersIcon}
          color="bg-green-500"
        />
        <StatCard
          title="Total Products"
          value={stats.products.count}
          change={stats.products.change}
          changeType={stats.products.changeType}
          icon={CubeIcon}
          color="bg-purple-500"
        />
        <StatCard
          title="Total Sales"
          value={stats.sales.count}
          change={stats.sales.change}
          changeType={stats.sales.changeType}
          icon={ChartBarIcon}
          color="bg-orange-500"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardBody className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Typography variant="h6" color="blue-gray" className="mb-2 dark:text-white">
                  Inventory Health
                </Typography>
                <Typography variant="small" color="gray" className="dark:text-gray-400">
                  Keep an eye on stock and reorder levels.
                </Typography>
              </div>
              <div className="rounded-2xl bg-blue-500 p-3 text-white">
                <CubeIcon className="w-6 h-6" />
              </div>
            </div>
            <div className="mt-6 space-y-4">
              <div className="rounded-2xl bg-gray-50 p-4 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
                  <span>Low stock items</span>
                  <span className="font-semibold text-gray-900 dark:text-white">24</span>
                </div>
              </div>
              <div className="rounded-2xl bg-gray-50 p-4 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
                  <span>Out of stock</span>
                  <span className="font-semibold text-gray-900 dark:text-white">8</span>
                </div>
              </div>
              <div className="rounded-2xl bg-gray-50 p-4 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
                  <span>Reorder alerts</span>
                  <span className="font-semibold text-gray-900 dark:text-white">14</span>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="xl:col-span-2 dark:bg-gray-800 dark:border-gray-700">
          <CardBody className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <Typography variant="h6" color="blue-gray" className="dark:text-white">
                  Recent Transactions
                </Typography>
                <Typography variant="small" color="gray" className="dark:text-gray-300">
                  Latest sales and purchase activity.
                </Typography>
              </div>
              <button className="rounded-full bg-blue-50 px-4 py-2 text-sm text-blue-700 hover:bg-blue-100 dark:bg-blue-900 dark:text-blue-200 dark:hover:bg-blue-800 transition">
                View all
              </button>
            </div>
            <div className="mt-6 overflow-x-auto">
              <table className="min-w-full text-left text-sm text-gray-600 dark:text-gray-300">
                <thead className="border-b border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="px-4 py-3">Transaction</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {[
                    { title: 'Purchase order #1234', type: 'Purchase', amount: '$2,450.00', status: 'Completed', date: 'Apr 18, 2026' },
                    { title: 'Sale invoice #5678', type: 'Sale', amount: '$1,980.00', status: 'Paid', date: 'Apr 18, 2026' },
                    { title: 'Stock adjustment', type: 'Inventory', amount: '$0.00', status: 'Pending', date: 'Apr 17, 2026' },
                  ].map((item, index) => (
                    <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-900">
                      <td className="px-4 py-4 font-medium text-gray-900 dark:text-white">{item.title}</td>
                      <td className="px-4 py-4 text-gray-600 dark:text-gray-300">{item.type}</td>
                      <td className="px-4 py-4 text-gray-900 dark:text-white">{item.amount}</td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${item.status === 'Paid' || item.status === 'Completed' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300'}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-gray-600 dark:text-gray-300">{item.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardBody className="p-6">
            <Typography variant="h6" color="blue-gray" className="dark:text-white mb-4">
              Quick Links
            </Typography>
            <div className="grid gap-3 sm:grid-cols-2">
              <button className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-4 text-left transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800">
                <div className="rounded-2xl bg-blue-500 p-3 text-white">
                  <ChartBarIcon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-white">Sales Report</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Analyze revenue trends</div>
                </div>
              </button>
              <button className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-4 text-left transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800">
                <div className="rounded-2xl bg-green-500 p-3 text-white">
                  <UsersIcon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-white">Manage Staff</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">View user roles</div>
                </div>
              </button>
              <button className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-4 text-left transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800">
                <div className="rounded-2xl bg-purple-500 p-3 text-white">
                  <BuildingStorefrontIcon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-white">Suppliers</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Review vendor data</div>
                </div>
              </button>
              <button className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-4 text-left transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800">
                <div className="rounded-2xl bg-orange-500 p-3 text-white">
                  <ArrowUpIcon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-900 dark:text-white">Stock Alerts</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">View all low stock items</div>
                </div>
              </button>
            </div>
          </CardBody>
        </Card>

        <Card className="dark:bg-gray-800 dark:border-gray-700">
          <CardBody className="p-6">
            <Typography variant="h6" color="blue-gray" className="dark:text-white mb-4">
              Performance Summary
            </Typography>
            <div className="space-y-4 text-sm text-gray-600 dark:text-gray-300">
              <div className="rounded-2xl bg-gray-50 p-4 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Average Order Value</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Last 30 days</p>
                  </div>
                  <p className="text-lg font-semibold text-green-600 dark:text-green-400">$185.40</p>
                </div>
              </div>
              <div className="rounded-2xl bg-gray-50 p-4 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">New Customers</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">This month</p>
                  </div>
                  <p className="text-lg font-semibold text-blue-600 dark:text-blue-400">120</p>
                </div>
              </div>
              <div className="rounded-2xl bg-gray-50 p-4 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Completed Orders</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Daily average</p>
                  </div>
                  <p className="text-lg font-semibold text-purple-600 dark:text-purple-400">78</p>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
