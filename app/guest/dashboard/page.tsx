"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { DoorOpen, Calendar, User, Phone, CheckCircle, Clock, MapPin, LogOut, Plus } from "lucide-react";
import { supabase } from "@/lib/supabase";
import toast from "react-hot-toast";

export default function GuestDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [passes, setPasses] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    visitor_name: "",
    contact: "",
    purpose: "Meeting Student",
    host_room: ""
  });

  useEffect(() => {
    fetchPasses();
  }, []);

  async function fetchPasses() {
    try {
      const { data, error } = await supabase
        .from("visitor_logs")
        .select("*")
        .order("check_in", { ascending: false })
        .limit(10);
      
      if (error) {
        console.error("Error fetching passes:", error);
      } else if (data) {
        setPasses(data);
      }
    } catch (err) {
      console.error("Fetch error:", err);
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log("Inserting data:", formData);
      
      const { data, error } = await supabase
        .from("visitor_logs")
        .insert([{
          visitor_name: formData.visitor_name,
          contact: formData.contact,
          purpose: formData.purpose,
          host_room: formData.host_room,
          check_in: new Date().toISOString()
        }])
        .select();

      if (error) {
        console.error("Supabase error:", error);
        throw error;
      }

      console.log("Success:", data);
      toast.success("Gate pass generated successfully!");
      setFormData({ visitor_name: "", contact: "", purpose: "Meeting Student", host_room: "" });
      fetchPasses();
    } catch (err: any) {
      console.error("Full error:", err);
      toast.error(err.message || "Failed to generate pass. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("guest_user");
    toast.success("Logged out successfully");
    router.push("/role-selection");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center shadow-lg">
              <DoorOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Guest Portal</h1>
              <p className="text-xs text-gray-500">Visitor Management System</p>
            </div>
          </div>
          
          <button
            onClick={handleLogout}
            className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Gate Pass Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2"
          >
            <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Request Gate Pass</h2>
                <p className="text-gray-600">Fill in visitor details to generate entry pass</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Visitor Name *
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                      <input
                        name="visitor_name"
                        value={formData.visitor_name}
                        onChange={handleChange}
                        type="text"
                        required
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                        placeholder="John Smith"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Contact Number *
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                      <input
                        name="contact"
                        value={formData.contact}
                        onChange={handleChange}
                        type="tel"
                        required
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                        placeholder="+91 98765 43210"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Purpose of Visit *
                    </label>
                    <select
                      name="purpose"
                      value={formData.purpose}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    >
                      <option>Meeting Student</option>
                      <option>Official Work</option>
                      <option>Attending Event</option>
                      <option>Delivery</option>
                      <option>Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Host Room Number
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                      <input
                        name="host_room"
                        value={formData.host_room}
                        onChange={handleChange}
                        type="text"
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                        placeholder="e.g., 301-A"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-4 rounded-xl font-semibold hover:from-emerald-700 hover:to-teal-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg"
                >
                  <Plus className="w-5 h-5" />
                  <span>{loading ? "Generating Pass..." : "Generate Gate Pass"}</span>
                </button>
              </form>
            </div>
          </motion.div>

          {/* Stats & Recent Passes */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-2xl shadow-xl p-6">
              <h3 className="text-lg font-semibold mb-4">Today's Stats</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-emerald-100">Total Visitors</span>
                  <span className="text-2xl font-bold">{passes.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-emerald-100">Active Now</span>
                  <span className="text-2xl font-bold">{passes.filter(p => !p.check_out).length}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Clock className="w-5 h-5 mr-2 text-emerald-600" />
                Recent Gate Passes
              </h3>
              
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {passes.map((pass) => (
                  <div key={pass.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow bg-gray-50">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-semibold text-gray-900">{pass.visitor_name}</h4>
                        <p className="text-sm text-gray-600">{pass.contact}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        pass.check_out ? "bg-gray-200 text-gray-700" : "bg-emerald-100 text-emerald-700"
                      }`}>
                        {pass.check_out ? "Exited" : "Active"}
                      </span>
                    </div>
                    
                    <div className="text-xs text-gray-500 space-y-1">
                      <p>Purpose: {pass.purpose}</p>
                      {pass.host_room && <p>Room: {pass.host_room}</p>}
                      <p>Check-in: {new Date(pass.check_in).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
                
                {passes.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <Clock className="w-12 h-12 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No gate passes yet</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}