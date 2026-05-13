"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { ShoppingCart, PlusCircle, LogOut } from "lucide-react";

export default function ShopPage() {
  const [user, setUser] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [cart, setCart] = useState<any[]>([]);
  const [newItem, setNewItem] = useState({ title: "", description: "", price: "" });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      router.push("/");
    }
  }, [router]);

  useEffect(() => {
    if (user) {
      fetchItems();
      fetchCart();
    }
  }, [user]);

  const fetchItems = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/items", {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setItems(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCart = async () => {
    if (!user) return;
    try {
      const res = await axios.get(`http://localhost:5000/api/cart/${user.id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setCart(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parseFloat(newItem.price) <= 0) {
      alert("Price must be a positive number");
      return;
    }
    if (newItem.title.trim().length < 3) {
      alert("Title must be at least 3 characters long");
      return;
    }

    try {
      await axios.post("http://localhost:5000/api/items", {
        ...newItem,
        ownerId: user.id,
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setNewItem({ title: "", description: "", price: "" });
      fetchItems();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddToCart = async (itemId: number) => {
    try {
      await axios.post("http://localhost:5000/api/cart", {
        userId: user.id,
        itemId,
        quantity: 1
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      fetchCart();
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/");
  };

  if (!user) return <div>Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50 text-black">
      <nav className="bg-white shadow p-4 flex justify-between items-center sticky top-0 z-50">
        <h1 className="text-2xl font-bold text-blue-600">Marketplace</h1>
        <div className="flex items-center gap-4">
          <span className="font-medium text-gray-700">Role: {user.role}</span>
          <button onClick={() => setIsCartOpen(!isCartOpen)} className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
            <ShoppingCart size={24} />
            {cart.length > 0 && (
              <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {cart.reduce((acc, curr) => acc + curr.quantity, 0)}
              </span>
            )}
          </button>
          <button onClick={handleLogout} className="text-gray-600 hover:text-red-500 transition-colors">
            <LogOut size={24} />
          </button>
        </div>
      </nav>

      <main className="p-8 max-w-7xl mx-auto flex gap-8">
        <div className="flex-1">
          {user.role === 'Seller' && (
            <div className="bg-white p-6 rounded-xl shadow-sm mb-8 border border-gray-100">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><PlusCircle className="text-blue-500"/> List New Item</h2>
              <form onSubmit={handleCreateItem} className="flex gap-4 items-end">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">Title</label>
                  <input required className="w-full border rounded-lg p-2" value={newItem.title} onChange={e => setNewItem({...newItem, title: e.target.value})} />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <input required className="w-full border rounded-lg p-2" value={newItem.description} onChange={e => setNewItem({...newItem, description: e.target.value})} />
                </div>
                <div className="w-32">
                  <label className="block text-sm font-medium mb-1">Price</label>
                  <input type="number" step="0.01" required className="w-full border rounded-lg p-2" value={newItem.price} onChange={e => setNewItem({...newItem, price: e.target.value})} />
                </div>
                <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 font-medium h-[42px]">List Item</button>
              </form>
            </div>
          )}

          <h2 className="text-2xl font-bold mb-6">Available Items</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map(item => (
              <div key={item.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                <p className="text-gray-600 mb-4 h-12 overflow-hidden">{item.description}</p>
                <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
                  <span className="text-lg font-bold text-green-600">${item.price}</span>
                  <button 
                    onClick={() => handleAddToCart(item.id)}
                    className="bg-blue-50 text-blue-600 px-4 py-2 rounded-lg font-medium hover:bg-blue-100 transition-colors"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
            {items.length === 0 && <p className="text-gray-500 col-span-full py-12 text-center bg-white rounded-xl">No items available yet.</p>}
          </div>
        </div>

        {isCartOpen && (
          <div className="w-80 bg-white shadow-xl rounded-xl p-6 h-fit sticky top-24 border border-gray-100">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><ShoppingCart /> Your Cart</h2>
            {cart.length === 0 ? (
              <p className="text-gray-500 text-center py-8">Cart is empty</p>
            ) : (
              <div className="space-y-4">
                {cart.map(c => (
                  <div key={c.id} className="flex justify-between items-center pb-4 border-b border-gray-50">
                    <div>
                      <p className="font-bold text-gray-800">{c.title}</p>
                      <p className="text-sm text-gray-500">Qty: {c.quantity}</p>
                    </div>
                    <span className="font-medium text-green-600">${(c.price * c.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <div className="pt-4 border-t border-gray-200 mt-4">
                  <div className="flex justify-between items-center mb-6">
                    <span className="font-bold text-lg">Total</span>
                    <span className="font-bold text-xl text-green-600">
                      ${cart.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0).toFixed(2)}
                    </span>
                  </div>
                  <button className="w-full bg-black text-white py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors">
                    Checkout (Not Implemented)
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
