import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import CustomerTable from "./components/CustomerTable";
import CreateCustomer from "./components/CreateCustomer";
import EditCustomer from "./components/EditCustomer";
import ViewTable from "./components/ViewTable";
import "./App.css";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<CustomerTable />} />
        <Route path="/create" element={<CreateCustomer />} />
        <Route path="/edit/:customerid" element={<EditCustomer />} />
        <Route path="/view/:id" element={<ViewTable />} />
      </Routes>
    </Router>
  );
}
