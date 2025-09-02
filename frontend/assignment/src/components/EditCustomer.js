import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

export default function EditCustomer() {
  const { customerid } = useParams();
  const [customer, setCustomer] = useState(null);
  const [validation, setValidation] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`http://localhost:8000/customers/${customerid}`)
      .then((res) => res.json())
      .then((data) => {
        const [fName, lName] = data.name?.split(" ") ?? ["", ""];
        setCustomer({
          id: data.id,
          firstName: fName,
          lastName: lName,
          place: data.place ?? "",
          phone: data.phone ?? "",
          addresses: data.addresses?.length
            ? data.addresses
            : [{ street: "", city: "", state: "", zip: "" }],
        });
      });
  }, [customerid]);

  if (!customer) return <p>Loading...</p>;

  const handleChange = (field, value) =>
    setCustomer({ ...customer, [field]: value });

  const handleAddressChange = (index, field, value) => {
    const updated = [...customer.addresses];
    updated[index][field] = value;
    setCustomer({ ...customer, addresses: updated });
  };

  const addAddress = () =>
    setCustomer({
      ...customer,
      addresses: [...customer.addresses, { street: "", city: "", state: "", zip: "" }],
    });

  const removeAddress = (index) =>
    setCustomer({
      ...customer,
      addresses: customer.addresses.filter((_, i) => i !== index),
    });

  const handleSubmit = (e) => {
    e.preventDefault();
    const { id, firstName, lastName, place, phone, addresses } = customer;
    if (!id || !firstName || !lastName || !place || !phone) {
      setValidation(true);
      return;
    }
    const invalidAddr = addresses.some(a => !a.street || !a.city || !a.state || !a.zip);
    if (invalidAddr) {
      setValidation(true);
      return;
    }

    const payload = {
      id,
      name: `${firstName} ${lastName}`.trim(),
      place,
      phone,
      addresses,
    };

    fetch(`http://localhost:8000/customers/${customerid}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Update failed");
        alert("Customer updated!");
        navigate("/");
      })
      .catch((err) => console.error(err));
  };

  return (
    <div className="form-container">
      <h2>Edit Customer</h2>
      <form onSubmit={handleSubmit}>
        <label>ID:</label>
        <input value={customer.id} onChange={(e) => handleChange("id", e.target.value)} />
        {validation && !customer.id && <span>Please enter ID</span>}

        <label>First Name:</label>
        <input value={customer.firstName} onChange={(e) => handleChange("firstName", e.target.value)} />
        {validation && !customer.firstName && <span>Please enter First Name</span>}

        <label>Last Name:</label>
        <input value={customer.lastName} onChange={(e) => handleChange("lastName", e.target.value)} />
        {validation && !customer.lastName && <span>Please enter Last Name</span>}

        <label>Place:</label>
        <input value={customer.place} onChange={(e) => handleChange("place", e.target.value)} />
        <label>Phone:</label>
        <input value={customer.phone} onChange={(e) => handleChange("phone", e.target.value)} />

        <h3>Addresses</h3>
        {customer.addresses.map((a, idx) => (
          <div key={idx} className="address-group">
            <input placeholder="Street" value={a.street} onChange={(e) => handleAddressChange(idx, "street", e.target.value)} />
            <input placeholder="City" value={a.city} onChange={(e) => handleAddressChange(idx, "city", e.target.value)} />
            <input placeholder="State" value={a.state} onChange={(e) => handleAddressChange(idx, "state", e.target.value)} />
            <input placeholder="Zip" value={a.zip} onChange={(e) => handleAddressChange(idx, "zip", e.target.value)} />
            {customer.addresses.length > 1 && (
              <button type="button" onClick={() => removeAddress(idx)}>Remove</button>
            )}
          </div>
        ))}
        <button type="button" onClick={addAddress}>Add Address</button>
        <div>
          <button type="submit">Save</button>
          <Link to="/">Back</Link>
        </div>
      </form>
    </div>
  );
}
