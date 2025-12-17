import React, { useState, useEffect } from "react";
import axios from "axios";

const InvoiceForm = () => {
  const [customer, setCustomer] = useState("Yasar");
  const [items, setItems] = useState([]); // all items from API
  const [selectedItems, setSelectedItems] = useState([]); // items added to invoice
  const [discount, setDiscount] = useState(0);
  const [selectedItemId, setSelectedItemId] = useState(""); // for dropdown
  const [qty, setQty] = useState(1); // quantity for selected item

  // fetch items from API
  useEffect(() => {
    axios
      .get("http://localhost:8000/api/items/")
      .then(res => setItems(res.data))
      .catch(err => console.log(err));
  }, []);

  // add item from dropdown to invoice
  const addItem = () => {
    if (!selectedItemId) return;

    const item = items.find(i => i.id === parseInt(selectedItemId));
    if (!item) return;

    // check if item already exists in selectedItems
    const exists = selectedItems.find(i => i.id === item.id);
    if (exists) {
      // update quantity if already exists
      const updated = selectedItems.map(i =>
        i.id === item.id
          ? { ...i, qty: i.qty + Number(qty), amount: (i.qty + Number(qty)) * i.price }
          : i
      );
      setSelectedItems(updated);
    } else {
      // add new item
      setSelectedItems([
        ...selectedItems,
        { ...item, qty: Number(qty), amount: Number(qty) * item.price },
      ]);
    }

    // reset dropdown
    setSelectedItemId("");
    setQty(1);
  };

  // handle quantity change for items already in invoice
  const handleQtyChange = (id, qty) => {
    const updatedItems = selectedItems.map(item =>
      item.id === id ? { ...item, qty: Number(qty), amount: Number(qty) * item.price } : item
    );
    setSelectedItems(updatedItems);
  };

  const total = selectedItems.reduce((acc, item) => acc + item.amount, 0);
  const grandTotal = total - (total * discount) / 100;
  // Send invoice data to Django API
  const submitInvoice = () => {
    const invoiceData = {
      date: new Date().toISOString().split("T")[0], // YYYY-MM-DD
      custname: customer,
      items: selectedItems.map(item => ({
        item: item.id,
        qty: item.qty,
        amount: item.amount,
      })),
      totalamount: total,
      discount: discount,
      grandtotal: grandTotal,
    };

    axios
      .post("http://localhost:8000/api/invoices/", invoiceData)
      .then(res => alert("Invoice submitted successfully!"))
      .catch(err => console.error("Error submitting invoice:", err));
  };

  return (
    <div style={{ width: "600px", margin: "20px auto", fontFamily: "Arial" }}>
      <h2>Invoice</h2>
      <div>
        <label>Date: </label>
        <span>{new Date().toLocaleDateString()}</span>
      </div>
      <div>
        <label>Customer: </label>
        <input
          type="text"
          value={customer}
          onChange={e => setCustomer(e.target.value)}
        />
      </div>

      <div style={{ marginTop: "20px" }}>
        <select
          value={selectedItemId}
          onChange={e => setSelectedItemId(e.target.value)}
        >
          <option value="">Select Item</option>
          {items.map(item => (
            <option key={item.id} value={item.id}>
              {item.itemname} - {item.price}
            </option>
          ))}
        </select>
        <input
          type="number"
          value={qty}
          min="1"
          style={{ width: "50px", marginLeft: "10px" }}
          onChange={e => setQty(e.target.value)}
        />
        <button onClick={addItem} style={{ marginLeft: "10px" }}>
          Add Item
        </button>
        
      </div>

      {selectedItems.length > 0 && (
        <table
          style={{ width: "100%", borderCollapse: "collapse", marginTop: "20px" }}
        >
          <thead>
            <tr>
              <th>Item</th>
              <th>Rate</th>
              <th>Qty</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {selectedItems.map(item => (
              <tr key={item.id}>
                <td>{item.itemname}</td>
                <td>{item.price}</td>
                <td>
                  <input
                    type="number"
                    value={item.qty}
                    min="1"
                    onChange={e => handleQtyChange(item.id, e.target.value)}
                    style={{ width: "50px" }}
                  />
                </td>
                <td>{item.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div style={{ marginTop: "20px" }}>
        <div>Total: {total}</div>
        <div>
          Discount:{" "}
          <input
            type="number"
            value={discount}
            min="0"
            onChange={e => setDiscount(Number(e.target.value))}
          />
        </div>
        <div>
          <strong>Grand Total: {grandTotal}</strong>
        </div>
      </div>

      <div style={{ marginTop: "20px" }}>
        <button onClick={() => alert("PDF Generated!")}>Print PDF</button>
        <button onClick={submitInvoice} style={{ marginLeft: "10px" }}>
          Submit Invoice
        </button>
      </div>
    </div>
  );
};

export default InvoiceForm;
