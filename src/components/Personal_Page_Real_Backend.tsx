"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { authService, User } from "@/services/authService";

// API base (adjust if different)
const API_BASE_URL = "http://192.168.8.100/token-trade-clone/backend";

export default function PersonalPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState("Profile");
  const [error, setError] = useState<string | null>(null);

  // States for sections
  const [profileData, setProfileData] = useState<any>({});
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [tradingPreferences, setTradingPreferences] = useState<any>({});
  const [referralStats, setReferralStats] = useState<any>({});

  // Fetch user + section data
useEffect(() => {
  async function fetchData() {
    try {
      const fetchedUser = await authService.getCurrentUser();
      if (!fetchedUser) {
        setLoading(false);
        return;
      }

      setUser(fetchedUser);

      // now safe
      const [profileRes, paymentRes, tradingRes, referralRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/user/${fetchedUser.id}`),
        axios.get(`${API_BASE_URL}/api/payment-methods`, { params: { user_id: fetchedUser.id } }),
        axios.get(`${API_BASE_URL}/api/trading-preferences`, { params: { user_id: fetchedUser.id } }),
        axios.get(`${API_BASE_URL}/api/referrals/stats`, { params: { user_id: fetchedUser.id } }),
      ]);

      setProfileData(profileRes.data);
      setPaymentMethods(paymentRes.data);
      setTradingPreferences(tradingRes.data);
      setReferralStats(referralRes.data);

    } catch (err) {
      console.error(err);
      setError("Failed to load account data.");
    } finally {
      setLoading(false);
    }
  }
  fetchData();
}, []);

  // Save Profile
  const saveProfile = async () => {
    try {
      await axios.post(`${API_BASE_URL}/api/user/update`, {
        user_id: user?.id,
        ...profileData,
      });
      alert("Profile updated successfully");
    } catch {
      alert("Failed to update profile");
    }
  };

  // Save Trading Preferences
  const saveTradingPreferences = async () => {
    try {
      await axios.post(`${API_BASE_URL}/api/trading-preferences/update`, {
        user_id: user?.id,
        ...tradingPreferences,
      });
      alert("Preferences updated successfully");
    } catch {
      alert("Failed to update preferences");
    }
  };

  // Add Payment Method
  const addPaymentMethod = async (method: any) => {
    try {
      const res = await axios.post(`${API_BASE_URL}/api/payment-methods/add`, {
        user_id: user?.id,
        ...method,
      });
      setPaymentMethods((prev) => [...prev, res.data]);
    } catch {
      alert("Failed to add payment method");
    }
  };

  // Remove Payment Method
  const removePaymentMethod = async (id: number) => {
    try {
      await axios.post(`${API_BASE_URL}/api/payment-methods/remove`, {
        user_id: user?.id,
        id,
      });
      setPaymentMethods((prev) => prev.filter((m) => m.id !== id));
    } catch {
      alert("Failed to remove payment method");
    }
  };

  // Logout
  const handleLogout = async () => {
    await authService.logout();
    window.location.href = "/login";
  };

  if (loading) return <p className="p-4">Loading...</p>;
  if (error) return <p className="p-4 text-red-500">{error}</p>;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Sidebar / Menu */}
      <div className="flex space-x-4 border-b pb-2">
        {["Profile", "Security", "Payment", "Trading", "Referral", "Support", "Settings"].map(
          (tab) => (
            <button
              key={tab}
              onClick={() => setActiveSection(tab)}
              className={`px-4 py-2 font-medium ${
                activeSection === tab
                  ? "border-b-2 border-blue-600 text-blue-600"
                  : "text-gray-500"
              }`}
            >
              {tab}
            </button>
          )
        )}
      </div>

      {/* Sections */}
      <div className="mt-6">
        {activeSection === "Profile" && (
          <section className="bg-white p-6 rounded-lg shadow space-y-4">
            <h2 className="text-xl font-bold mb-2">Profile Information</h2>
            <input
              className="border p-2 w-full"
              value={profileData.name || ""}
              onChange={(e) =>
                setProfileData({ ...profileData, name: e.target.value })
              }
              placeholder="Name"
            />
            <input
              className="border p-2 w-full"
              value={profileData.email || ""}
              onChange={(e) =>
                setProfileData({ ...profileData, email: e.target.value })
              }
              placeholder="Email"
            />
            <button
              onClick={saveProfile}
              className="px-4 py-2 bg-blue-600 text-white rounded"
            >
              Save Changes
            </button>
          </section>
        )}

        {activeSection === "Payment" && (
          <section className="bg-white p-6 rounded-lg shadow space-y-4">
            <h2 className="text-xl font-bold">Payment Methods</h2>
            <ul>
              {paymentMethods.map((m) => (
                <li key={m.id} className="flex justify-between border-b py-2">
                  <span>{m.type === "Visa" ? `Visa ****${m.last4}` : m.email}</span>
                  <button
                    onClick={() => removePaymentMethod(m.id)}
                    className="text-red-600"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
            <button
              onClick={() => addPaymentMethod({ type: "Visa", last4: "4321" })}
              className="px-4 py-2 bg-green-600 text-white rounded"
            >
              Add Visa (demo)
            </button>
          </section>
        )}

        {activeSection === "Trading" && (
          <section className="bg-white p-6 rounded-lg shadow space-y-4">
            <h2 className="text-xl font-bold">Trading Preferences</h2>
            <label>
              <input
                type="checkbox"
                checked={tradingPreferences.notifications || false}
                onChange={(e) =>
                  setTradingPreferences({
                    ...tradingPreferences,
                    notifications: e.target.checked,
                  })
                }
              />{" "}
              Enable Notifications
            </label>
            <button
              onClick={saveTradingPreferences}
              className="px-4 py-2 bg-blue-600 text-white rounded"
            >
              Save Preferences
            </button>
          </section>
        )}

        {activeSection === "Referral" && (
          <section className="bg-white p-6 rounded-lg shadow space-y-4">
            <h2 className="text-xl font-bold">Referral Program</h2>
            <p>Referral Code: {referralStats.code}</p>
            <p>Earnings: ${referralStats.earnings}</p>
          </section>
        )}

        {activeSection === "Settings" && (
          <section className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold mb-2">Account Settings</h2>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded"
            >
              Logout
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
