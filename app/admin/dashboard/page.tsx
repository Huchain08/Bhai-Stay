"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { 
  LayoutDashboard, Users, AlertCircle, DollarSign, 
  Settings, LogOut, TrendingUp, Home, CheckCircle,
  XCircle, Clock, Eye
} from "lucide-react";

type TabType = "overview" | "complaints" | "fees" | "students" | "settings";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [rooms, setRooms] = useState<any[]>([]);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [fees, setFees] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalRooms: 0,
    occupied: 0,
    available: 0,
    totalStudents: 0,
    totalComplaints: 0,
    pendingComplaints: 0,
    totalRevenue: 0,
    pendingFees: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    // Fetch rooms
    const { data: roomsData } = await supabase.from("rooms").select("*");
    if (roomsData) {
      setRooms(roomsData);
      let occupied = 0, available = 0;
      roomsData.forEach(room => {
        if (room.occupied === 0) available++;
        else occupied++;
      });
      setStats(prev => ({ ...prev, totalRooms: roomsData.length, occupied, available }));
    }

    // Fetch students
    const { data: studentsData } = await supabase
      .from("students")
      .select("*, users(email)");
    if (studentsData) {
      setStudents(studentsData);
      setStats(prev => ({ ...prev, totalStudents: studentsData.length }));
    }

    // Fetch complaints
    const { data: complaintsData } = await supabase
      .from("complaints")
      .select(`*, students(name, room_number)`);
    if (complaintsData) {
      setComplaints(complaintsData);
      const pending = complaintsData.filter(c => c.status !== "resolved").length;
      setStats(prev => ({ ...prev, totalComplaints: complaintsData.length, pendingComplaints: pending }));
    }

    // Fetch fees
    const { data: feesData } = await supabase
      .from("fees")
      .select(`*, students(name, roll_number)`);
    if (feesData) {
      setFees(feesData);
      const totalRevenue = feesData
        .filter(f => f.status === "paid")
        .reduce((sum, f) => sum + parseFloat(f.amount || 0), 0);
      const pendingFees = feesData
        .filter(f => f.status === "pending")
        .reduce((sum, f) => sum + parseFloat(f.amount || 0), 0);
      setStats(prev => ({ ...prev, totalRevenue, pendingFees }));
    }

    setLoading(false);
  }

  const getRoomColor = (room: any) => {
    if (room.occupied === 0) return "bg-emerald-500";
    if (room.occupied >= room.capacity) return "bg-red-500";
    return "bg-amber-400";
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 fixed h-full">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">HostelHub</h1>
              <p className="text-xs text-gray-500">Admin Panel</p>
            </div>
          </div>
        </div>

        <nav className="p-4 space-y-1">
          <button
            onClick={() => setActiveTab("overview")}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === "overview" ? "bg-blue-50 text-blue-700" : "text-gray-700 hover:bg-gray-50"
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab("complaints")}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === "complaints" ? "bg-blue-50 text-blue-700" : "text-gray-700 hover:bg-gray-50"
            }`}
          >
            <AlertCircle className="w-5 h-5" />
            <span>Complaints</span>
            {stats.pendingComplaints > 0 && (
              <span className="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                {stats.pendingComplaints}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("fees")}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === "fees" ? "bg-blue-50 text-blue-700" : "text-gray-700 hover:bg-gray-50"
            }`}
          >
            <DollarSign className="w-5 h-5" />
            <span>Fees & Income</span>
          </button>

          <button
            onClick={() => setActiveTab("students")}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === "students" ? "bg-blue-50 text-blue-700" : "text-gray-700 hover:bg-gray-50"
            }`}
          >
            <Users className="w-5 h-5" />
            <span>Students</span>
          </button>

          <button
            onClick={() => setActiveTab("settings")}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === "settings" ? "bg-blue-50 text-blue-700" : "text-gray-700 hover:bg-gray-50"
            }`}
          >
            <Settings className="w-5 h-5" />
            <span>Settings</span>
          </button>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-100">
          <button 
            onClick={() => { localStorage.removeItem('admin_user'); window.location.href = '/'; }}
            className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8">
        <AnimatePresence mode="wait">
          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
                <p className="text-gray-600 mt-1">Real-time hostel statistics</p>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Total Rooms</p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalRooms}</p>
                    </div>
                    <Home className="w-10 h-10 text-blue-500 opacity-20" />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Occupancy Rate</p>
                      <p className="text-3xl font-bold text-emerald-600 mt-2">
                        {stats.totalRooms > 0 ? Math.round((stats.occupied / stats.totalRooms) * 100) : 0}%
                      </p>
                    </div>
                    <TrendingUp className="w-10 h-10 text-emerald-500 opacity-20" />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Total Students</p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalStudents}</p>
                    </div>
                    <Users className="w-10 h-10 text-purple-500 opacity-20" />
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Total Revenue</p>
                      <p className="text-3xl font-bold text-emerald-600 mt-2">₹{stats.totalRevenue.toLocaleString()}</p>
                    </div>
                    <DollarSign className="w-10 h-10 text-emerald-500 opacity-20" />
                  </div>
                </div>
              </div>

              {/* Room Grid Preview */}
              <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Live Room Status</h3>
                  <div className="flex items-center space-x-4 text-sm">
                    <span className="flex items-center">
                      <span className="w-3 h-3 bg-emerald-500 rounded-full mr-2"></span>
                      Available ({stats.available})
                    </span>
                    <span className="flex items-center">
                      <span className="w-3 h-3 bg-amber-400 rounded-full mr-2"></span>
                      Partial
                    </span>
                    <span className="flex items-center">
                      <span className="w-3 h-3 bg-red-500 rounded-full mr-2"></span>
                      Full ({stats.occupied})
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-10 md:grid-cols-20 gap-1 max-h-[400px] overflow-y-auto p-3 bg-slate-50 rounded-lg">
                  {rooms.slice(0, 200).map((room) => (
                    <div
                      key={room.id}
                      className={`${getRoomColor(room)} text-white text-[10px] font-bold p-1.5 rounded text-center cursor-pointer hover:scale-110 transition-transform`}
                      title={`Room ${room.room_number} | ${room.occupied}/${room.capacity}`}
                    >
                      {room.room_number}
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-2 text-center">Showing first 200 rooms. Total: {stats.totalRooms}</p>
              </div>

              {/* Recent Complaints Preview */}
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Complaints</h3>
                <div className="space-y-3">
                  {complaints.slice(0, 5).map((c) => (
                    <div key={c.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{c.title}</p>
                        <p className="text-sm text-gray-500">{c.students?.name} • Room {c.students?.room_number}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        c.status === "resolved" ? "bg-green-100 text-green-700" :
                        c.status === "in_progress" ? "bg-yellow-100 text-yellow-700" :
                        "bg-gray-100 text-gray-700"
                      }`}>
                        {c.status}
                      </span>
                    </div>
                  ))}
                  {complaints.length === 0 && <p className="text-gray-500 text-center">No complaints yet</p>}
                </div>
              </div>
            </motion.div>
          )}

          {/* COMPLAINTS TAB */}
          {activeTab === "complaints" && (
            <motion.div
              key="complaints"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Student Complaints</h1>
                <p className="text-gray-600 mt-1">Manage and track all complaints</p>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="space-y-4">
                  {complaints.map((c) => (
                    <div key={c.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <h4 className="font-semibold text-gray-900">{c.title}</h4>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                              c.status === "resolved" ? "bg-green-100 text-green-700" :
                              c.status === "in_progress" ? "bg-yellow-100 text-yellow-700" :
                              "bg-gray-100 text-gray-700"
                            }`}>
                              {c.status}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mt-2">{c.description}</p>
                          <div className="flex items-center space-x-4 mt-3 text-xs text-gray-500">
                            <span className="flex items-center">
                              <Users className="w-3 h-3 mr-1" />
                              {c.students?.name}
                            </span>
                            <span>•</span>
                            <span>Room {c.students?.room_number}</span>
                            <span>•</span>
                            <span>{new Date(c.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {complaints.length === 0 && (
                    <div className="text-center py-12">
                      <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                      <p className="text-gray-500 text-lg">No complaints yet!</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* FEES TAB */}
          {activeTab === "fees" && (
            <motion.div
              key="fees"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Fees & Income</h1>
                <p className="text-gray-600 mt-1">Track all fee payments and revenue</p>
              </div>

              {/* Financial Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white p-6 rounded-xl shadow-lg">
                  <p className="text-sm opacity-90">Total Revenue</p>
                  <p className="text-3xl font-bold mt-2">₹{stats.totalRevenue.toLocaleString()}</p>
                  <p className="text-xs mt-2 opacity-75">From paid fees</p>
                </div>

                <div className="bg-gradient-to-br from-amber-400 to-amber-500 text-white p-6 rounded-xl shadow-lg">
                  <p className="text-sm opacity-90">Pending Dues</p>
                  <p className="text-3xl font-bold mt-2">₹{stats.pendingFees.toLocaleString()}</p>
                  <p className="text-xs mt-2 opacity-75">Awaiting payment</p>
                </div>

                <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
                  <p className="text-sm opacity-90">Collection Rate</p>
                  <p className="text-3xl font-bold mt-2">
                    {stats.totalRevenue + stats.pendingFees > 0 
                      ? Math.round((stats.totalRevenue / (stats.totalRevenue + stats.pendingFees)) * 100) 
                      : 0}%
                  </p>
                  <p className="text-xs mt-2 opacity-75">Of total expected</p>
                </div>
              </div>

              {/* Fees List */}
              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">All Fee Records</h3>
                <div className="space-y-3">
                  {fees.map((fee) => (
                    <div key={fee.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex items-center space-x-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          fee.status === "paid" ? "bg-green-100" : "bg-amber-100"
                        }`}>
                          {fee.status === "paid" ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <Clock className="w-5 h-5 text-amber-600" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{fee.type}</p>
                          <p className="text-sm text-gray-500">{fee.students?.name} • {fee.students?.roll_number}</p>
                          <p className="text-xs text-gray-400 mt-1">Due: {new Date(fee.due_date).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-gray-900">₹{parseFloat(fee.amount).toLocaleString()}</p>
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium mt-1 ${
                          fee.status === "paid" ? "bg-green-100 text-green-700" :
                          fee.status === "overdue" ? "bg-red-100 text-red-700" :
                          "bg-amber-100 text-amber-700"
                        }`}>
                          {fee.status}
                        </span>
                      </div>
                    </div>
                  ))}
                  {fees.length === 0 && <p className="text-gray-500 text-center py-8">No fee records found</p>}
                </div>
              </div>
            </motion.div>
          )}

          {/* STUDENTS TAB */}
          {activeTab === "students" && (
            <motion.div
              key="students"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Students</h1>
                <p className="text-gray-600 mt-1">Manage all registered students</p>
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-6">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Name</th>
                        <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Roll Number</th>
                        <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Room</th>
                        <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Phone</th>
                        <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Email</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {students.map((student) => (
                        <tr key={student.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-medium text-gray-900">{student.name}</td>
                          <td className="px-4 py-3 text-gray-600">{student.roll_number}</td>
                          <td className="px-4 py-3">
                            <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                              {student.room_number}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-gray-600">{student.phone}</td>
                          <td className="px-4 py-3 text-gray-600 text-sm">{student.users?.email}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {students.length === 0 && <p className="text-gray-500 text-center py-8">No students found</p>}
                </div>
              </div>
            </motion.div>
          )}

          {/* SETTINGS TAB */}
          {activeTab === "settings" && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
                <p className="text-gray-600 mt-1">Configure hostel management system</p>
              </div>

              <div className="max-w-2xl bg-white rounded-xl border border-gray-200 p-6 space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">General Settings</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Hostel Name</label>
                      <input type="text" defaultValue="HostelHub Management" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Contact Email</label>
                      <input type="email" defaultValue="admin@hostelhub.com" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">System Information</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-gray-500">Version</span>
                      <span className="font-medium">1.0.0</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-gray-500">Database</span>
                      <span className="font-medium text-green-600">Connected</span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-gray-500">Last Backup</span>
                      <span className="font-medium">Today, 2:00 AM</span>
                    </div>
                  </div>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                    Save Changes
                  </button>
                  <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium">
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}