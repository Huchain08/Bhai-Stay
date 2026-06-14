"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

export default function RoleSelection() {
  const router = useRouter();

  const roles = [
    {
      id: "student",
      title: "Student",
      path: "/student/login",
      description: "Access your room, fees, and complaints",
      svg: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-24 h-24">
          <path d="M12 3L1 9L12 15L21 10.09V17H23V9M5 13.18V17.18L12 21L19 17.18V13.18L12 17L5 13.18Z" />
        </svg>
      ),
      color: "from-blue-400 to-blue-600",
    },
    {
      id: "guest",
      title: "Guest",
      path: "/guest/login",
      description: "Visitor management and gate passes",
      svg: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-24 h-24">
          <path d="M19 19V16H5V19H2V21H22V19H19M12 2C9.5 2 7.29 3.12 5.84 5L3 6.5V8.5L5.84 10C7.29 11.88 9.5 13 12 13C14.5 13 16.71 11.88 18.16 10L21 8.5V6.5L18.16 5C16.71 3.12 14.5 2 12 2M12 4C13.96 4 15.72 4.93 16.94 6.41L12 9L7.06 6.41C8.28 4.93 10.04 4 12 4Z" />
        </svg>
      ),
      color: "from-emerald-400 to-emerald-600",
    },
    {
      id: "admin",
      title: "Admin",
      path: "/admin/login",
      description: "Manage hostel operations",
      svg: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-24 h-24">
          <path d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3M19 19H5V5H19V19M7 7H17V9H7V7M7 11H17V13H7V11M7 15H13V17H7V15Z" />
        </svg>
      ),
      color: "from-purple-400 to-purple-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl w-full"
      >
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-6xl font-bold text-center mb-4 text-gray-800"
        >
          I Am A
        </motion.h1>
        
        <div className="grid md:grid-cols-3 gap-8 mt-16">
          {roles.map((role, index) => (
            <motion.div
              key={role.id}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.2 }}
              whileHover={{ scale: 1.05, y: -10 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => router.push(role.path)}
              className="cursor-pointer bg-white rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all"
            >
              <div className={`w-32 h-32 mx-auto mb-6 rounded-2xl bg-gradient-to-br ${role.color} flex items-center justify-center shadow-lg text-white`}>
                {role.svg}
              </div>
              <h2 className="text-3xl font-bold text-center mb-3 text-gray-800">
                {role.title}
              </h2>
              <p className="text-center text-gray-600">
                {role.description}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}