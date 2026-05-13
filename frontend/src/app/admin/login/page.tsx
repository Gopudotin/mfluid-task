"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Hardcoded Admin Credentials
    if (email === "admin@enterprise.com" && password === "admin123") {
      localStorage.setItem("isAdminLoggedIn", "true");
      router.push("/admin");
    } else {
      setError("Unauthorized access. Invalid admin credentials.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="bg-slate-800 p-6 text-center text-white">
          <div className="inline-flex p-3 bg-red-500 rounded-full mb-4">
            <ShieldAlert size={32} />
          </div>
          <h2 className="text-2xl font-bold">Admin Portal</h2>
          <p className="text-slate-400 text-sm mt-1">Enterprise Management System</p>
        </div>
        
        <form onSubmit={handleAdminLogin} className="p-8 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm text-center">
              {error}
            </div>
          )}
          
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Admin Email</label>
            <input 
              type="email" 
              required 
              className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-slate-800 focus:border-transparent outline-none transition-all text-black"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@enterprise.com"
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Security Key</label>
            <input 
              type="password" 
              required 
              className="w-full border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-slate-800 focus:border-transparent outline-none transition-all text-black"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          
          <button 
            type="submit" 
            className="w-full bg-slate-800 text-white font-bold py-4 rounded-xl hover:bg-slate-700 transition-colors shadow-lg"
          >
            Authenticate
          </button>
          
          <button 
            type="button"
            onClick={() => router.push('/')}
            className="w-full text-slate-500 text-sm hover:text-slate-800 transition-colors"
          >
            Return to User Portal
          </button>
        </form>
      </div>
    </div>
  );
}
