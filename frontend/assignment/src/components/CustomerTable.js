import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function CustomerTable() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();


  const fetchCustomers = () => {
    fetch("http://localhost:8000/customers")
      .then((res) => res.json())
      .then((data) => setCustomers(data))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Delete a customer details 
  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this customer?")) return;

    fetch(`http://localhost:8000/customers/${id}`, {
      method: "DELETE",
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to delete");
        
        fetchCustomers();
      })
      .catch((err) => console.error(err));
  };

  const filteredCustomers = customers.filter((c) => {
    const lowerSearch = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(lowerSearch) ||
      c.addresses.some(
        (addr) =>
          addr.city.toLowerCase().includes(lowerSearch) ||
          addr.zip.toLowerCase().includes(lowerSearch)
      )
    );
  });

  return (
    <div className="table-container">
      <h2 className="header-bar">Customer List</h2>
      <input
        type="text"
        placeholder="Search by Name, City or Pincode"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="search-input"
      />
      <table>
        <thead>
          <tr>
            <th>ID</th><th>Name</th><th>Place</th><th>Phone</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredCustomers.map((c) => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.name}</td>
              <td>
                {c.place}
                {c.addresses && c.addresses.length === 1 && (
                  <span className="address-tag">1 Address</span>
                )}
              </td>
              <td>{c.phone}</td>
              <td>
                <Link to={`/view/${c.id}`} className="btn btn-view">View</Link>
                <Link to={`/edit/${c.id}`} className="btn btn-edit">Edit</Link>

                <button
                  className="btn btn-danger"
                  onClick={() => handleDelete(c.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button
        className="btn1 btn-add top-add-btn"
        onClick={() => navigate("/create")}
      >
        Add Customer +
      </button>
    </div>
  );
}
