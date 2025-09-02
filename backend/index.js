const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
const PORT = 8000;

app.use(cors());
app.use(express.json());

/**
 * GET all customers (with addresses)
 */
app.get("/customers", (req, res) => {
  const sql = "SELECT * FROM customers";
  db.all(sql, [], (err, customers) => {
    if (err) return res.status(500).json({ error: err.message });
    if (customers.length === 0) return res.json([]);

    let count = 0;
    const result = [];

    customers.forEach((c) => {
      db.all(
        "SELECT street, city, state, zip FROM addresses WHERE customer_id = ?",
        [c.id],
        (err2, addresses) => {
          if (err2) return res.status(500).json({ error: err2.message });

          result.push({ ...c, addresses });
          count++;
          if (count === customers.length) res.json(result);
        }
      );
    });
  });
});

/**
 * GET single customer
 */
app.get("/customers/:id", (req, res) => {
  const { id } = req.params;
  db.get("SELECT * FROM customers WHERE id = ?", [id], (err, customer) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!customer) return res.status(404).json({ error: "Not found" });

    db.all(
      "SELECT street, city, state, zip FROM addresses WHERE customer_id = ?",
      [id],
      (err2, addresses) => {
        if (err2) return res.status(500).json({ error: err2.message });
        res.json({ ...customer, addresses });
      }
    );
  });
});

/**
 * CREATE new customer
 */
app.post("/customers", (req, res) => {
  const { id, name, place, phone, addresses } = req.body;

  db.run(
    "INSERT INTO customers (id, name, place, phone) VALUES (?, ?, ?, ?)",
    [id, name, place, phone],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });

      if (addresses && addresses.length > 0) {
        addresses.forEach((a) => {
          db.run(
            "INSERT INTO addresses (customer_id, street, city, state, zip) VALUES (?, ?, ?, ?, ?)",
            [id, a.street, a.city, a.state, a.zip]
          );
        });
      }

      res.status(201).json({ message: "Customer created" });
    }
  );
});

/**
 * UPDATE customer (replace addresses)
 */
app.put("/customers/:id", (req, res) => {
  const { id } = req.params;
  const { name, place, phone, addresses } = req.body;

  db.run(
    "UPDATE customers SET name = ?, place = ?, phone = ? WHERE id = ?",
    [name, place, phone, id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });

      // Replace addresses
      db.run("DELETE FROM addresses WHERE customer_id = ?", [id], (err2) => {
        if (err2) return res.status(500).json({ error: err2.message });

        if (addresses && addresses.length > 0) {
          addresses.forEach((a) => {
            db.run(
              "INSERT INTO addresses (customer_id, street, city, state, zip) VALUES (?, ?, ?, ?, ?)",
              [id, a.street, a.city, a.state, a.zip]
            );
          });
        }

        res.json({ message: "Customer updated" });
      });
    }
  );
});

/**
 * DELETE customer
 */
app.delete("/customers/:id", (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM customers WHERE id = ?", [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Customer deleted" });
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
