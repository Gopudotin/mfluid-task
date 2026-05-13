"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function AdminPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const router = useRouter();

  useEffect(() => {
    const isAdmin = localStorage.getItem("isAdminLoggedIn");
    if (isAdmin !== "true") {
      router.push("/admin/login");
    } else {
      fetchUsers();
    }
  }, [router]);

  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/users", {
        headers: { 'x-admin-secret': 'enterprise-admin-key' }
      });
      // Password field is naturally omitted from the API response per our backend SELECT query
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (user: any) => {
    setEditingId(user.id);
    setEditForm(user);
  };

  const handleSave = async (id: number) => {
    if (editForm.full_name.trim().length < 3) return alert("Name is too short");
    if (!editForm.email.includes("@")) return alert("Invalid email");

    try {
      await axios.put(`http://localhost:5000/api/users/${id}`, editForm, {
        headers: { 'x-admin-secret': 'enterprise-admin-key' }
      });
      setEditingId(null);
      fetchUsers();
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("isAdminLoggedIn");
    router.push("/admin/login");
  };

  return (
    <div className="p-8 text-black bg-white min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded">Logout</button>
      </div>

      <div className="overflow-x-auto bg-gray-50 rounded-lg shadow">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-200">
              <th className="p-3 border-b">ID</th>
              <th className="p-3 border-b">Full Name</th>
              <th className="p-3 border-b">Email</th>
              <th className="p-3 border-b">Mobile</th>
              <th className="p-3 border-b">Location</th>
              <th className="p-3 border-b">Role</th>
              <th className="p-3 border-b">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id} className="hover:bg-gray-100">
                <td className="p-3 border-b">{user.id}</td>
                <td className="p-3 border-b">
                  {editingId === user.id ? (
                    <input className="border p-1 w-full" value={editForm.full_name || ''} onChange={e => setEditForm({...editForm, full_name: e.target.value})} />
                  ) : user.full_name}
                </td>
                <td className="p-3 border-b">
                  {editingId === user.id ? (
                    <input className="border p-1 w-full" value={editForm.email || ''} onChange={e => setEditForm({...editForm, email: e.target.value})} />
                  ) : user.email}
                </td>
                <td className="p-3 border-b">
                  {editingId === user.id ? (
                    <input className="border p-1 w-full" value={editForm.mobile_number || ''} onChange={e => setEditForm({...editForm, mobile_number: e.target.value})} />
                  ) : user.mobile_number}
                </td>
                <td className="p-3 border-b">
                  {editingId === user.id ? (
                    <input className="border p-1 w-full" value={editForm.location || ''} onChange={e => setEditForm({...editForm, location: e.target.value})} />
                  ) : user.location}
                </td>
                <td className="p-3 border-b">
                  {editingId === user.id ? (
                    <select className="border p-1 w-full" value={editForm.role || ''} onChange={e => setEditForm({...editForm, role: e.target.value})}>
                      <option value="Buyer">Buyer</option>
                      <option value="Seller">Seller</option>
                      <option value="Admin">Admin</option>
                    </select>
                  ) : user.role}
                </td>
                <td className="p-3 border-b">
                  {editingId === user.id ? (
                    <div className="flex gap-2">
                      <button onClick={() => handleSave(user.id)} className="text-green-600 hover:underline">Save</button>
                      <button onClick={() => setEditingId(null)} className="text-gray-600 hover:underline">Cancel</button>
                    </div>
                  ) : (
                    <button onClick={() => handleEdit(user)} className="text-blue-600 hover:underline">Edit</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
