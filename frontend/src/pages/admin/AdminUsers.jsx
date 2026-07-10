import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { HiOutlineMagnifyingGlass, HiOutlineEye, HiOutlineNoSymbol, HiOutlineCheckCircle, HiOutlineTrash, HiOutlineUsers } from 'react-icons/hi2'
import { getUsers, blockUser, unblockUser, deleteUser } from '../../services/userService'
import { formatDate } from '../../utils/constants'
import Modal from '../../components/Modal'
import { TableSkeleton } from '../../components/LoadingSkeleton'

const ROLE_OPTIONS = [
  { value: '', label: 'All Roles' },
  { value: 'user', label: 'User' },
  { value: 'restaurant_owner', label: 'Restaurant Owner' },

  { value: 'admin', label: 'Admin' },
]

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [selectedUser, setSelectedUser] = useState(null)

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true)
      const params = {}
      if (search) params.search = search
      if (roleFilter) params.role = roleFilter
      const res = await getUsers(params)
      const body = res.data
      setUsers(Array.isArray(body.data) ? body.data : [])
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }, [search, roleFilter])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  const handleBlockToggle = async (user) => {
    try {
      if (user.isBlocked) {
        await unblockUser(user._id)
        toast.success('User unblocked')
      } else {
        await blockUser(user._id)
        toast.success('User blocked')
      }
      fetchUsers()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user status')
    }
  }

  const handleDelete = async (id) => {
    try {
      await deleteUser(id)
      toast.success('User deleted successfully')
      setDeleteConfirm(null)
      fetchUsers()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user')
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">Users</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">{users.length} users</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <HiOutlineMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email..." className="w-full pl-11 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all" />
        </div>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="px-3 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent outline-none text-gray-700 dark:text-gray-300">
          {ROLE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={8} cols={6} />
      ) : users.length === 0 ? (
        <div className="text-center py-16 text-gray-400 dark:text-gray-500">
          <HiOutlineUsers className="w-16 h-16 mx-auto mb-4 opacity-40" />
          <p className="text-lg font-medium">No users found</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-700">
                  <th className="text-left py-4 px-4 text-gray-500 dark:text-gray-400 font-medium">Name</th>
                  <th className="text-left py-4 px-4 text-gray-500 dark:text-gray-400 font-medium">Email</th>
                  <th className="text-left py-4 px-4 text-gray-500 dark:text-gray-400 font-medium">Role</th>
                  <th className="text-left py-4 px-4 text-gray-500 dark:text-gray-400 font-medium">Status</th>
                  <th className="text-left py-4 px-4 text-gray-500 dark:text-gray-400 font-medium">Joined</th>
                  <th className="text-right py-4 px-4 text-gray-500 dark:text-gray-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id} className="border-b border-gray-50 dark:border-gray-700/50 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {user.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <span className="font-medium text-gray-900 dark:text-gray-100">{user.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-700 dark:text-gray-300">{user.email}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        user.role === 'admin'
                          ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                          : user.role === 'restaurant_owner'
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                          : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400'
                      }`}>
                        {user.role?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1 text-xs font-medium ${user.isBlocked ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                        {user.isBlocked ? <HiOutlineNoSymbol className="w-3.5 h-3.5" /> : <HiOutlineCheckCircle className="w-3.5 h-3.5" />}
                        {user.isBlocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-500 dark:text-gray-400 text-xs">{formatDate(user.createdAt)}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => setSelectedUser(user)} className="p-2 rounded-lg text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors" title="View Details"><HiOutlineEye className="w-4 h-4" /></button>
                        <button onClick={() => handleBlockToggle(user)} className={`p-2 rounded-lg transition-colors ${user.isBlocked ? 'text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20' : 'text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'}`} title={user.isBlocked ? 'Unblock' : 'Block'}>
                          {user.isBlocked ? <HiOutlineCheckCircle className="w-4 h-4" /> : <HiOutlineNoSymbol className="w-4 h-4" />}
                        </button>
                        <button onClick={() => setDeleteConfirm(user)} className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors" title="Delete"><HiOutlineTrash className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={!!selectedUser} onClose={() => setSelectedUser(null)} title="User Details" size="md"
        actions={<button onClick={() => setSelectedUser(null)} className="px-4 py-2.5 text-sm font-medium bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg transition-colors">Close</button>}
      >
        {selectedUser && (
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-4 pb-4 border-b border-gray-100 dark:border-gray-700">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white text-xl font-bold">{selectedUser.name?.charAt(0)?.toUpperCase()}</div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-lg">{selectedUser.name}</h3>
                <p className="text-gray-500 dark:text-gray-400">{selectedUser.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><span className="text-gray-500 dark:text-gray-400 block">Role</span><span className="text-gray-900 dark:text-gray-100 font-medium">{selectedUser.role?.replace('_', ' ')}</span></div>
              <div><span className="text-gray-500 dark:text-gray-400 block">Status</span><span className={`font-medium ${selectedUser.isBlocked ? 'text-red-500' : 'text-green-500'}`}>{selectedUser.isBlocked ? 'Blocked' : 'Active'}</span></div>
              <div><span className="text-gray-500 dark:text-gray-400 block">Phone</span><span className="text-gray-900 dark:text-gray-100">{selectedUser.phone || 'N/A'}</span></div>
              <div><span className="text-gray-500 dark:text-gray-400 block">Joined</span><span className="text-gray-900 dark:text-gray-100">{formatDate(selectedUser.createdAt)}</span></div>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete User" size="sm"
        actions={
          <>
            <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">Cancel</button>
            <button onClick={() => handleDelete(deleteConfirm._id)} className="px-4 py-2.5 text-sm font-medium bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors">Delete</button>
          </>
        }
      >
        <p className="text-gray-600 dark:text-gray-400">Are you sure you want to delete <strong className="text-gray-900 dark:text-gray-100">{deleteConfirm?.name}</strong>? This action cannot be undone.</p>
      </Modal>
    </motion.div>
  )
}