import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";

export default function ViewTable() {
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);

  useEffect(() => {
    fetch(`http://localhost:8000/customers/${id}`)
      .then((res) => res.json())
      .then((data) => setCustomer(data))
      .catch((err) => console.error(err));
  }, [id]);

  if (!customer) return <p>Loading...</p>;

  return (
    <div className="view-container">
      <h2>Customer Details</h2>
      <p><strong>ID:</strong> {customer.id}</p>
      <p><strong>Name:</strong> {customer.name}</p>
      <p><strong>Place:</strong> {customer.place}</p>
      <p><strong>Phone:</strong> {customer.phone}</p>

      <h3>Addresses</h3>
      {customer.addresses.map((a, i) => (
        <div key={i} className="address-view">
          <p>{a.street}, {a.city}, {a.state}, {a.zip}</p>
        </div>
      ))}
      <Link to="/" className="btn btn-customer-back">Back</Link>
    </div>
  );
}
