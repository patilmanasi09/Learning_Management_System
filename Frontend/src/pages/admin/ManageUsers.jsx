import { useEffect, useState } from "react";
import { getAllUsersApi, toggleUserStatusApi } from "../../api/authApi";
import Loader from "../../components/common/Loader";

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState("");
  const [togglingId, setTogglingId] = useState(null);

  const loadUsers = async () => {
    setLoading(true);
    const { data } = await getAllUsersApi(roleFilter ? { role: roleFilter } : {});
    setUsers(data.users);
    setLoading(false);
  };

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleFilter]);

  const handleToggle = async (id) => {
    setTogglingId(id);
    await toggleUserStatusApi(id);
    await loadUsers();
    setTogglingId(null);
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Manage Users</h2>
        <select className="form-select w-auto" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          <option value="student">Students</option>
          <option value="instructor">Instructors</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td><span className="badge bg-light text-dark text-capitalize">{u.role}</span></td>
                  <td>
                    <span className={`badge ${u.isActive ? "bg-success" : "bg-secondary"}`}>
                      {u.isActive ? "Active" : "Deactivated"}
                    </span>
                  </td>
                  <td className="small text-secondary">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>
                    {u.role !== "admin" && (
                      <button
                        className={`btn btn-sm ${u.isActive ? "btn-outline-danger" : "btn-outline-success"}`}
                        disabled={togglingId === u._id}
                        onClick={() => handleToggle(u._id)}
                      >
                        {u.isActive ? "Deactivate" : "Activate"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr><td colSpan="6" className="text-secondary">No users found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;