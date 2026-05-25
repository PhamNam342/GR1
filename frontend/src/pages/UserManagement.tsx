import { useEffect, useState } from 'react';
import { Badge } from '../components/badge';
import {Button} from '../components/button';
import { Plus, Lock, Edit, Search, Filter } from 'lucide-react';
import toast, {Toaster} from "react-hot-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/select';
import { Input } from '../components/input';
import { apiUrl } from '../lib/api';
interface User {
    id: number;
    username: string;
    name: string;
    role_name: string;
    date_of_birth: string;
    hometown: string;
    status: string;
}
type EditUserPayload = {
  name: string;
  username: string;
  date_of_birth: string;
  hometown: string;
  password?: string;
};
export default function UserManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [edit, setEdit] = useState(false);
  const [ActivateUser, setActivateUser] = useState<User | null>(null);
  const [Activate, setActivate] = useState(false);
  const [editForm, seteditForm] = useState({
    name: '',
    username: '',
    date_of_birth: '',
    hometown: '',
    password: '',
  }); 
  const [form, setForm] = useState({
    name: '',
    username: '',
    role: '',
    date_of_birth: '',
    hometown: '',
    password: '',
  });
  const fetchUsers = async () => {
    try {
      const response = await fetch(apiUrl('/api/admin/users'));

      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }

      const data = await response.json();
      console.log('Fetched users:', data);

      setUsers(data.data);
      console.log('User roles:', data.data.map((u: User) => u.role_name));
      console.log('User statuses:', data.data.map((u: User) => u.status));
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        console.log('An unknown error occurred');
      }
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
  fetchUsers();
}, []);
  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-500">{error}</div>;
  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-purple-100 text-purple-800';
      case 'tourguide':
        return 'bg-indigo-100 text-indigo-800';
      case 'driver':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active':
        return 'bg-green-100 text-green-800';
      case 'Disable':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  const formatDate = (date: string) => {
  if (!date) return "N/A";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "Invalid";
  return d.toLocaleDateString("en-CA");
};
  const generatePassword =() =>{
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+";
    let password = "";
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => { 
  e.preventDefault();

  try {
    const res = await fetch(apiUrl("/api/admin/add-user"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(form),
    });
    console.log(form);
    if (!res.ok){
      const err  = await res.json();
      console.log("SERVER ERROR:", err); 
      throw new Error(err.message || "Add failed");
    }

    setForm({
      name: "",
      username: "",
      role: "",
      date_of_birth: "",
      hometown: "",
      password: "", 
    });
    await fetchUsers(); // Tải lại danh sách người dùng sau khi thêm mới
    setIsOpen(false);
    toast.success("Thêm user thành công "); // Hiển thị thông báo thành công

  } catch (err: unknown) { // unknown là kiểu dữ liệu mới trong TypeScript, nó an toàn hơn any vì bạn phải kiểm tra kiểu trước khi sử dụng
    if (err instanceof Error) {
      alert("Lỗi: " + err.message);
    } else {
      alert("Lỗi: An unknown error occurred");
    }
  }
};
const handleEdit = (user: User) => {
  setEditUser(user);
  seteditForm({
    name: user.name,
    username: user.username,
    date_of_birth: formatDate(user.date_of_birth),
    hometown: user.hometown,
    password: "", // Không hiển thị mật khẩu cũ, để trống cho người dùng nhập mật khẩu mới nếu muốn
  });
  setEdit(true);
};
const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  if (!editUser) return;

  const payload: EditUserPayload = {
    name: editForm.name,
    username: editForm.username,
    date_of_birth: editForm.date_of_birth,
    hometown: editForm.hometown,
  };
  if (editForm.password.trim() !== "") {
    payload.password = editForm.password;
  }

  try {
    const res = await fetch(
      apiUrl(`/api/admin/edit-user/${editUser.id}`),
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || "Edit failed");
    }

    setEdit(false);
    setEditUser(null);
    seteditForm({
      name: "",
      username: "",
      date_of_birth: "",
      hometown: "",
      password: "",
    });

    await fetchUsers();
    toast.success("Chỉnh sửa user thành công");
  } catch (err: unknown) {
    if (err instanceof Error) {
      alert("Lỗi: " + err.message);
    } else {
      alert("Lỗi: An unknown error occurred");
    }
  }
};
const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
  const { name, value } = e.target;
  seteditForm((prev) => ({ ...prev, [name]: value }));
};
// Hàm kích hoạt người dùng 
const handleActivate = async (user: User) => {
  setActivateUser(user);
  setActivate(true);
};
const handleActivateUser = async (user: User) => {
  try {
    const res = await fetch(apiUrl(`/api/admin/activate-user/${user.id}`), {
      method: "PUT",
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.message || "Activation failed");
    }

    await fetchUsers();
    toast.success("User activated successfully");
  } catch (err: unknown) {
    if (err instanceof Error) {
      alert("Error: " + err.message);
    } else {
      alert("Error: An unknown error occurred");
    }
  }
};
const normalizeStatus = (s: string) =>
  s?.trim().toLowerCase();
// Hàm filter người dùng
 const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "all" || user.role_name === roleFilter;
    const userStatusTrimmed = user.status ? user.status.trim() : "";
    const matchesStatus =
    statusFilter === "all" ||
    normalizeStatus(user.status) === normalizeStatus(statusFilter);

    console.log(`User: ${user.name}, Status: "${user.status}" (trimmed: "${userStatusTrimmed}"), Filter: "${statusFilter}", Match: ${matchesStatus}`);

    return matchesSearch && matchesRole && matchesStatus;
  });
  return (
  <div>
  <div className="mb-6">
    <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
    <p className="text-gray-600 text-sm mt-1">
      Manage admin and tour guide accounts
    </p>
  </div>

  {/* Toolbar */}
  <div className="bg-white/90 backdrop-blur-xl rounded-xl shadow-lg p-4 mb-5 border border-gray-200/50">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Input */}
          <div className="flex-1 min-w-[300px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 h-10 border-gray-200 focus:border-indigo-400 rounded-lg text-sm bg-white"
              />
            </div>
          </div>

          {/* Role Filter */}
          <div className="flex items-center gap-2">
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-[180px] h-10 rounded-lg border-gray-200 text-sm bg-white">
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="tourguide">Tour Guide</SelectItem>
                <SelectItem value="driver">Driver</SelectItem>
              </SelectContent>
            </Select>

            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px] h-10 rounded-lg border-gray-200 text-sm bg-white">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Disable">Disable</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Add User Button */}
          <Button className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 h-10 px-4 rounded-lg text-sm shadow-lg shadow-indigo-200" onClick={() => setIsOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add User
          </Button>
        </div>
    {(searchTerm || roleFilter !== "all" || statusFilter !== "all") && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            <div className="flex items-center gap-2 text-sm">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-gray-600">
                Showing <span className="font-bold text-indigo-600">{filteredUsers.length}</span> of{" "}
                <span className="font-bold text-gray-900">{users.length}</span> users
              </span>
              {searchTerm && (
                <Badge className="bg-indigo-100 text-indigo-700 text-xs">
                  Search: "{searchTerm}"
                </Badge>
              )}
              {roleFilter !== "all" && (
                <Badge className="bg-purple-100 text-purple-700 text-xs">
                  Role: {roleFilter}
                </Badge>
              )}
              {statusFilter !== "all" && (
                <Badge className="bg-emerald-100 text-emerald-700 text-xs">
                  Status: {statusFilter}
                </Badge>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchTerm("");
                  setRoleFilter("all");
                  setStatusFilter("all");
                }}
                className="h-7 px-2 text-xs text-gray-600 hover:text-indigo-600 ml-auto"
              >
                Clear all filters
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Users Table */}
      <div className="bg-white/90 backdrop-blur-xl rounded-xl shadow-lg border border-gray-200/50 overflow-hidden">
        {filteredUsers.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">No users found</h3>
            <p className="text-sm text-gray-600">
              {searchTerm || roleFilter !== "all" || statusFilter !== "all"
                ? "Try adjusting your filters to find what you're looking for"
                : "No users available"}
            </p>
            {(searchTerm || roleFilter !== "all" || statusFilter !== "all") && (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("");
                  setRoleFilter("all");
                  setStatusFilter("all");
                }}
                className="mt-4 h-9 px-4 rounded-lg border-gray-200 hover:bg-gray-50"
              >
                Clear filters
              </Button>
            )}
          </div>
  ) : (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
    {/* HEADER */}
    <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr] bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-700 uppercase">
      <div className="px-5 py-4 border-r">Name</div>
      <div className="px-5 py-4 border-r">Role</div>
      <div className="px-5 py-4 border-r">Date of Birth</div>
      <div className="px-5 py-4 border-r">Hometown</div>
      <div className="px-5 py-4 border-r">Status</div>
      <div className="px-5 py-4 text-center">Actions</div>
    </div>

    {/* BODY */}
    {filteredUsers.map((user) => (
      <div
      key={user.id}
      className={`grid grid-cols-[2fr_1fr_1fr_1fr_1fr_1fr] items-center border-gray-200
      ${user.status === "Disable" ? "bg-gray-100 opacity-50" : "hover:bg-gray-50"}
    `}
      >

        {/* NAME */}
        <div className="px-5 py-4  flex items-center gap-3 min-w-0">
          <div
            className={`w-9 h-9 flex-shrink-0 ${
              user.role_name === "admin"
                ? "bg-gradient-to-br from-purple-500 to-pink-500"
                : "bg-gradient-to-br from-indigo-500 to-purple-500"
            } rounded-lg flex items-center justify-center text-white text-xs font-semibold`}
          >
            {(user.name || "NA")
              .split(" ")
              .map((n) => n[0])
              .slice(0, 2)
              .join("")}
          </div>

          <div className="truncate font-semibold text-sm">
            {user.name || "Unknown"}
          </div>
        </div>

        {/* ROLE */}
        <div className="px-5 py-4 ">
          <Badge className={`${getRoleColor(user.role_name)} text-xs`}>
            {user.role_name}
          </Badge>
        </div>

        {/* DOB */}
        <div className="px-5 py-4  text-sm text-gray-600 whitespace-nowrap">
          {formatDate(user.date_of_birth)}
        </div>

        {/* HOMETOWN */}
        <div className="px-5 py-4  truncate">
          {user.hometown || "Unknown"}
        </div>

        {/* STATUS */}
        <div className="px-5 py-4 ">
          <Badge className={`${getStatusColor(user.status)} text-xs`}>
            {user.status !== "Disable" ? user.status : ""}
          </Badge>
          {user.status === "Disable" && (
          <span className="ml-2 text-xs font-bold px-2 py-0.5 rounded bg-red-100 text-red-700">
          DISABLED
          </span>
          )}
        </div>

        {/* ACTIONS */}
        <div className="px-5 py-4 flex justify-center gap-2">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => handleEdit(user)} disabled={user.status === "Disable"}>
            <Edit className="w-4 h-4" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-amber-600 hover:bg-amber-50"
            onClick={() => handleActivate(user)}
            disabled={user.status === "Disable"}
          >
            <Lock className="w-4 h-4" />
          </Button>
        </div>

      </div>
    ))}
  </div>
        )}
</div>
  {isOpen && (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-lg animate-fadeIn">
          <span className="flex items-center justify-center gap-2 mb-6 bg-gradient-to-r from-purple-500 to-pink-500 !text-white p-3 rounded-lg" >
          <h2 className="text-xl font-bold ">Add New User</h2>
          </span>
          <form onSubmit={handleSubmit}>
            
            {/* NAME */}
            <div className="mb-4 flex items-center gap-2">
              <label className=" w-20 block text-sm font-medium mb-1">Name</label>
              <input
                type="text"
                name= "name"
                value={form.name}
                onChange={handleInputChange} // changge input
                className="flex-1 border rounded-md p-2 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="mb-4 flex items-center gap-2">
              <label className=" w-20 block text-sm font-medium mb-1">UserName</label>
              <input
                type="text"
                name= "username"
                value={form.username}
                onChange={handleInputChange} // changge input
                className="flex-1 border rounded-md p-2 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className = "mb-4 flex items-center gap-2">
               <label className="w-20 block text-sm font-medium mb-1">Password</label>
              <div className ="flex items-center gap-2">
                <input
                  type="text"
                  name= "password"
                  value={form.password}
                  onChange={handleInputChange} // changge input
                  className="w-full border rounded-md p-2 focus:ring-2 focus:ring-indigo-500"
                />
                <Button type="button" variant="outline" className="bg-gray-200" onClick={() => setForm((prev) => ({ ...prev, password: generatePassword() }))}>
                  Generate
                </Button>
              </div>
            </div>  
            {/* ROLE */}
            <div className="mb-4 flex items-center gap-2">
              <label className="w-20 block text-sm font-medium mb-1">Role</label>
              <select className="flex-1 border rounded-md p-2" // flex -1 để select chiếm hết khoảng trống còn lại
                name = "role"
                value={form.role}
                onChange={handleInputChange}
                >
                <option value="">Select role</option>
                <option value="2">Tour Guide</option>
                <option value="3">Bus Driver</option>
              </select>
            </div>

            {/* DOB */}
            <div className="mb-4 flex items-center gap-2">
              <label className="w-25 block text-sm font-medium mb-1">Date of Birth</label>
              <input
                type="date"
                name = "date_of_birth"
                value={form.date_of_birth}
                onChange={handleInputChange}
                className="w-full border rounded-md p-2"
              />
            </div>

            {/* HOMETOWN */}
            <div className="mb-4 flex items-center gap-2">
              <label className="w-20 block text-sm font-medium mb-1">Hometown</label>
              <input
                type="text"
                name = "hometown"
                value={form.hometown}
                onChange={handleInputChange}
                className="w-full border rounded-md p-2"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                className="bg-indigo-600 text-white"
              >
                Add User
              </Button>
            </div>

          </form>
        </div>
      </div>
    )}
    {edit && (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
    <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-lg">

      <h2 className="text-xl font-bold mb-4">Edit User</h2>

      <form onSubmit={handleEditSubmit}>

        {/* NAME */}
        <input
          name="name"
          value={editForm.name}
          onChange={handleEditChange}
          className="w-full border p-2 mb-3 rounded"
          placeholder="Name"
        />

        {/* USERNAME */}
        <input
          name="username"
          value={editForm.username}
          onChange={handleEditChange}
          className="w-full border p-2 mb-3 rounded"
          placeholder="Username"
        />

        {/* DOB */}
        <input
          type="date"
          name="date_of_birth"
          value={editForm.date_of_birth}
          onChange={handleEditChange}
          className="w-full border p-2 mb-3 rounded"
        />

        {/* HOMETOWN */}
        <input
          name="hometown"
          value={editForm.hometown}
          onChange={handleEditChange}
          className="w-full border p-2 mb-3 rounded"
          placeholder="Hometown"
        />
          {/* PASSWORD */}  
        <input
          type="text"
          name="password"
          value={editForm.password}
          onChange={handleEditChange}
          className="w-full border p-2 mb-3 rounded"
          placeholder="New Password (leave blank to keep current)"
        />
        <div className="flex justify-end gap-2 mt-4">
          <button
            type="button"
            onClick={() => setEdit(false)}
            className="px-4 py-2 border rounded"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 text-white rounded"
          >
            Update
          </button>
        </div>

      </form>
    </div>
  </div>
)}
{
  Activate && (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-lg">
        <span className="flex items-center justify-center gap-2 mb-6 bg-gradient-to-r from-amber-400 to-orange-500 !text-white p-3 rounded-lg" >
        <h2 className="text-xl font-bold mb-4">Disable User</h2>
        </span>
        <p>Are you sure you want to disable this user?</p>
        <div className="flex justify-end gap-2 mt-4">
          <button
            type="button"
            onClick={() => setActivate(false)}
            className="px-4 py-2 border rounded"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => {
              if (ActivateUser) {
                handleActivateUser(ActivateUser);
                setActivate(false);
              }
            }}
            className="px-4 py-2 bg-red-600 text-white rounded"
          >
            Disable
          </button>
        </div>
      </div>
    </div>
  )
}
  <Toaster position="top-right" />
  </div>
);
}
