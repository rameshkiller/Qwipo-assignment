import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

export default function CreateCustomer() {
  const [customer, setCustomer] = useState({
    id: "",
    firstName: "",
    lastName: "",
    place: "",
    phone: "",
    addresses: [{ street: "", city: "", state: "", zip: "" }],
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (field, value) =>
    setCustomer((prev) => ({ ...prev, [field]: value }));

  const handleAddressChange = (i, f, v) => {
    const updated = [...customer.addresses];
    updated[i][f] = v;
    setCustomer((prev) => ({ ...prev, addresses: updated }));
  };

  const addAddress = () =>
    setCustomer((prev) => ({
      ...prev,
      addresses: [
        ...prev.addresses,
        { street: "", city: "", state: "", zip: "" },
      ],
    }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); // reset error

    const { id, firstName, lastName, place, phone, addresses } = customer;
    if (!id || !firstName || !lastName || !phone) {
      setError("Please fill in ID, First Name, Last Name, and Phone.");
      return;
    }

    try {
      const res = await fetch("http://localhost:8000/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          name: `${firstName} ${lastName}`,
          place,
          phone,
          addresses,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create customer");
      }

      alert("Customer Created!");
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="form-container">
      <h2>Create New Customer</h2>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <form onSubmit={handleSubmit}>
        <label>ID:</label>
        <input
          value={customer.id}
          onChange={(e) => handleChange("id", e.target.value)}
          required
        />

        <label>First Name:</label>
        <input
          value={customer.firstName}
          onChange={(e) => handleChange("firstName", e.target.value)}
          required
        />

        <label>Last Name:</label>
        <input
          value={customer.lastName}
          onChange={(e) => handleChange("lastName", e.target.value)}
          required
        />

        <label>Place:</label>
        <input
          value={customer.place}
          onChange={(e) => handleChange("place", e.target.value)}
        />

        <label>Phone:</label>
        <input
          value={customer.phone}
          onChange={(e) => handleChange("phone", e.target.value)}
          required
        />
        {error && <p className="error-message">{error}</p>}
        <h3>Addresses</h3>
        {customer.addresses.map((a, idx) => (
          <div key={idx}>
            <input
              placeholder="Street"
              value={a.street}
              onChange={(e) =>
                handleAddressChange(idx, "street", e.target.value)
              }
            />
            <input
              placeholder="City"
              value={a.city}
              onChange={(e) => handleAddressChange(idx, "city", e.target.value)}
            />
            <input
              placeholder="State"
              value={a.state}
              onChange={(e) =>
                handleAddressChange(idx, "state", e.target.value)
              }
            />
            <input
              placeholder="Zip"
              value={a.zip}
              onChange={(e) => handleAddressChange(idx, "zip", e.target.value)}
            />
          </div>
        ))}
        <button type="button" onClick={addAddress}>
          Add Address
        </button>

        <div className="form-buttons">
          <button type="submit">Save</button>
          <Link to="/">Back</Link>
        </div>
      </form>
    </div>
  );
}
