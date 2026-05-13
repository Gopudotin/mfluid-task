"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import SHA256 from "crypto-js/sha256";
import axios from "axios";
import { useDropzone } from "react-dropzone";

export default function AuthPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);

  // Login State
  const [loginEmail, setLoginEmail] = useState("");
  const passwordRef = useRef<HTMLInputElement>(null);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [lockoutTimer, setLockoutTimer] = useState(0);
  const [error, setError] = useState("");

  // Reg State
  const [regForm, setRegForm] = useState({
    fullName: "", mobileNumber: "", dob: "", location: "", role: "Buyer", email: "", passwordHash: ""
  });
  const [profilePic, setProfilePic] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const onDrop = (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setProfilePic(file);
      setPreview(URL.createObjectURL(file));
    }
  };
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: {'image/*': []} });

  useEffect(() => {
    let interval: any;
    if (lockoutTimer > 0) {
      interval = setInterval(() => setLockoutTimer((prev) => prev - 1), 1000);
    } else if (lockoutTimer === 0 && loginAttempts >= 3) {
      setLoginAttempts(0);
    }
    return () => clearInterval(interval);
  }, [lockoutTimer, loginAttempts]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (lockoutTimer > 0) return;

    const rawPassword = passwordRef.current?.value;
    if (!rawPassword) return;

    // Hashing password before sending to backend
    const hashedPassword = SHA256(rawPassword).toString();
    try {
      const res = await axios.post("http://localhost:5000/api/login", { email: loginEmail, password: hashedPassword });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      
      router.push('/shop');
    } catch (err: any) {
      setError("Invalid credentials");
      setLoginAttempts((prev) => {
        const newAttempts = prev + 1;
        if (newAttempts >= 3) setLockoutTimer(30);
        return newAttempts;
      });
    }
  };

  const handleRegChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setRegForm({ ...regForm, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setRegForm({ ...regForm, passwordHash: SHA256(raw).toString() });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Simple Frontend Validations
    if (regForm.fullName.length < 3) return setError("Full name must be at least 3 characters");
    if (!/^\d{10,}$/.test(regForm.mobileNumber)) return setError("Mobile number must be at least 10 digits");
    if (!/^\S+@\S+\.\S+$/.test(regForm.email)) return setError("Invalid email address");
    
    const today = new Date().toISOString().split('T')[0];
    if (regForm.dob > today) return setError("Date of birth cannot be in the future");

    try {
      await axios.post("http://localhost:5000/api/register", {
        ...regForm,
        password: regForm.passwordHash
      });
      setIsLogin(true);
      alert("Registered successfully!");
    } catch (err) {
      setError("Registration failed");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 text-black">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
        <h2 className="text-2xl font-bold text-center mb-6">{isLogin ? 'Login' : 'Register'}</h2>
        {error && <p className="text-red-500 text-sm text-center mb-4">{error}</p>}
        
        {isLogin ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input type="email" required className="w-full border rounded-lg p-2" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Password</label>
              <input type="password" required className="w-full border rounded-lg p-2" ref={passwordRef} />
            </div>
            <button 
              type="submit" 
              disabled={lockoutTimer > 0}
              className={`w-full text-white rounded-lg p-2 ${lockoutTimer > 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
            >
              {lockoutTimer > 0 ? `Locked (${lockoutTimer}s)` : 'Login'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
             <div {...getRootProps()} className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}`}>
               <input {...getInputProps()} />
               {preview ? (
                 <div className="flex flex-col items-center">
                   <img src={preview} alt="Preview" className="h-20 w-20 rounded-full object-cover mb-2" />
                   <span className="text-xs text-gray-500">Click or drag to change</span>
                 </div>
               ) : (
                 <p className="text-sm text-gray-500">Drag & drop profile pic, or click to select</p>
               )}
             </div>

             <input name="fullName" placeholder="Full Name" required className="w-full border rounded-lg p-2" onChange={handleRegChange} />
             <input name="mobileNumber" placeholder="Mobile Number" required className="w-full border rounded-lg p-2" onChange={handleRegChange} />
             <input type="date" name="dob" required className="w-full border rounded-lg p-2" onChange={handleRegChange} />
             <input name="location" placeholder="Location" required className="w-full border rounded-lg p-2" onChange={handleRegChange} />
             <select name="role" className="w-full border rounded-lg p-2" onChange={handleRegChange} value={regForm.role}>
               <option value="Buyer">Buyer</option>
               <option value="Seller">Seller</option>
             </select>
             <input type="email" name="email" placeholder="Email" required className="w-full border rounded-lg p-2" onChange={handleRegChange} />
             <input type="password" placeholder="Password" required className="w-full border rounded-lg p-2" onChange={handlePasswordChange} />

             <button type="submit" className="w-full bg-green-600 text-white rounded-lg p-2 hover:bg-green-700">Register</button>
          </form>
        )}
        
        <p className="text-center mt-4 text-sm text-gray-600">
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <button onClick={() => setIsLogin(!isLogin)} className="ml-1 text-blue-600 hover:underline">
            {isLogin ? 'Register' : 'Login'}
          </button>
        </p>
        <div className="mt-6 pt-6 border-t border-gray-100 text-center">
          <button onClick={() => router.push('/admin/login')} className="text-gray-400 text-xs hover:text-blue-500 transition-colors">
            Enterprise Admin Portal
          </button>
        </div>
      </div>
    </div>
  );
}
