import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { HiUser, HiCamera, HiLockClosed, HiEye, HiEyeSlash, HiMapPin, HiPlus, HiTrash, HiCheckCircle } from 'react-icons/hi2';
import { useDispatch, useSelector } from 'react-redux';
import { updateUserProfile, changeUserPassword, setCredentials } from '../redux/slices/authSlice';
import * as authService from '../services/authService';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Profile() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useSelector((state) => state.auth);
  const fileInputRef = useRef();

  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPasswords, setShowPasswords] = useState({ current: false, new: false, confirm: false });
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [newAddress, setNewAddress] = useState({ label: '', street: '', city: '', state: '', zip: '', country: '' });
  const [addingAddress, setAddingAddress] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(
    user?.avatar
      ? user.avatar.startsWith('http')
        ? user.avatar
        : user.avatar.startsWith('/uploads/')
          ? user.avatar
          : `/uploads/${user.avatar}`
      : null
  );

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', profile.name);
      formData.append('phone', profile.phone);
      if (avatarFile) formData.append('avatar', avatarFile);

      const { data } = await authService.updateProfile(formData);
      dispatch(setCredentials({ user: data.data, token: localStorage.getItem('token') }));
      toast.success('Profile updated successfully.');
      navigate('/');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (passwords.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    setChangingPassword(true);
    try {
      await dispatch(changeUserPassword(passwords)).unwrap();
      toast.success('Password changed');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPassword(false);
    }
  };

  const handleAddAddress = async () => {
    try {
      await authService.updateProfile({ addresses: [...(user?.addresses || []), newAddress] });
      toast.success('Address added');
      setNewAddress({ label: '', street: '', city: '', state: '', zip: '', country: '' });
      setAddingAddress(false);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to add address');
    }
  };

  const handleRemoveAddress = async (id) => {
    try {
      const updated = Array.isArray(user?.addresses) ? user.addresses.filter((a) => a._id !== id) : [];
      await authService.updateProfile({ addresses: updated });
      toast.success('Address removed');
    } catch {
      toast.error('Failed to remove address');
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-8">My Profile</h1>

        <div className="space-y-6">
          {/* Avatar */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-6">
              <div className="relative">
                <img
                  src={avatarPreview || 'https://i.pravatar.cc/120'}
                  alt=""
                  className="w-24 h-24 rounded-full object-cover border-4 border-orange-200 dark:border-orange-800"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 p-2 bg-orange-500 text-white rounded-full shadow-lg hover:bg-orange-600 transition"
                >
                  <HiCamera className="w-4 h-4" />
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">{user?.name}</h2>
                <p className="text-sm text-gray-500">{user?.email}</p>
                <span className="inline-block mt-1 px-3 py-0.5 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-full text-xs font-semibold capitalize">
                  {user?.role}
                </span>
              </div>
            </div>
          </div>

          {/* Edit Profile */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Edit Profile</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
                <input
                  type="text" value={profile.name}
                  onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                <input
                  type="email" value={user?.email || ''} disabled
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-600 text-gray-500 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                <input
                  type="tel" value={profile.phone}
                  onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={handleSaveProfile}
                disabled={saving}
                className="px-6 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-lg disabled:opacity-60 transition flex items-center gap-2"
              >
                {saving ? <><LoadingSpinner size="sm" /> Saving...</> : 'Save Changes'}
              </motion.button>
            </div>
          </div>

          {/* Change Password */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Change Password</h2>
            <div className="space-y-4">
              {['currentPassword', 'newPassword', 'confirmPassword'].map((field) => {
                const labelMap = { currentPassword: 'Current Password', newPassword: 'New Password', confirmPassword: 'Confirm Password' };
                const showKey = field.replace('Password', '').toLowerCase() || 'current';
                return (
                  <div key={field}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{labelMap[field]}</label>
                    <div className="relative">
                      <HiLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type={showPasswords[showKey] ? 'text' : 'password'}
                        value={passwords[field]}
                        onChange={(e) => setPasswords((p) => ({ ...p, [field]: e.target.value }))}
                        placeholder={labelMap[field]}
                        className="w-full pl-10 pr-12 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500"
                      />
                      <button type="button" onClick={() => setShowPasswords((p) => ({ ...p, [showKey]: !p[showKey] }))} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                        {showPasswords[showKey] ? <HiEyeSlash className="w-5 h-5" /> : <HiEye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                );
              })}
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={handleChangePassword}
                disabled={changingPassword}
                className="px-6 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-semibold rounded-lg disabled:opacity-60 transition flex items-center gap-2"
              >
                {changingPassword ? <><LoadingSpinner size="sm" /> Changing...</> : 'Change Password'}
              </motion.button>
            </div>
          </div>

          {/* Address Management */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">My Addresses</h2>
              <button onClick={() => setAddingAddress(!addingAddress)} className="flex items-center gap-1 text-sm text-orange-500 hover:text-orange-600 font-semibold">
                <HiPlus className="w-4 h-4" /> {addingAddress ? 'Cancel' : 'Add New'}
              </button>
            </div>

            {addingAddress && (
              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 space-y-3 mb-4">
                <input type="text" placeholder="Label (Home, Work...)" value={newAddress.label} onChange={(e) => setNewAddress((p) => ({ ...p, label: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 outline-none focus:ring-2 focus:ring-orange-500" />
                <input type="text" placeholder="Street address" value={newAddress.street} onChange={(e) => setNewAddress((p) => ({ ...p, street: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 outline-none focus:ring-2 focus:ring-orange-500" />
                <div className="grid grid-cols-2 gap-3">
                  <input type="text" placeholder="City" value={newAddress.city} onChange={(e) => setNewAddress((p) => ({ ...p, city: e.target.value }))} className="px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 outline-none focus:ring-2 focus:ring-orange-500" />
                  <input type="text" placeholder="State" value={newAddress.state} onChange={(e) => setNewAddress((p) => ({ ...p, state: e.target.value }))} className="px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 outline-none focus:ring-2 focus:ring-orange-500" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input type="text" placeholder="ZIP" value={newAddress.zip} onChange={(e) => setNewAddress((p) => ({ ...p, zip: e.target.value }))} className="px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 outline-none focus:ring-2 focus:ring-orange-500" />
                  <input type="text" placeholder="Country" value={newAddress.country} onChange={(e) => setNewAddress((p) => ({ ...p, country: e.target.value }))} className="px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 outline-none focus:ring-2 focus:ring-orange-500" />
                </div>
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddAddress}
                  className="px-4 py-2 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition"
                >
                  Save Address
                </motion.button>
              </div>
            )}

            <div className="space-y-3">
              {Array.isArray(user?.addresses) && user.addresses.length > 0 ? (
                user.addresses.map((addr) => (
                  <div key={addr._id} className="flex items-start justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">{addr.label || 'Address'}</p>
                      <p className="text-sm text-gray-500">{addr.street}, {addr.city}, {addr.state} {addr.zip}</p>
                    </div>
                    <button onClick={() => handleRemoveAddress(addr._id)} className="text-gray-400 hover:text-red-500 transition">
                      <HiTrash className="w-5 h-5" />
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500">No addresses saved yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}