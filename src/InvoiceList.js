import React, { useState, useEffect } from "react";
import axios from "axios";

const InvoiceList = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  const fetchInvoices = () => {
    setLoading(true);
    setError(null);
    axios
      .get("http://localhost:8000/api/invoices/list/")
      .then(res => setInvoices(res.data))
      .catch(err => setError(err.message || "Error fetching invoices"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  return (
    <div style={{ width: "800px", margin: "20px auto", fontFamily: "Arial" }}>
      <h2>Invoices</h2>

      <div style={{ marginBottom: "10px" }}>
        <button onClick={fetchInvoices}>Refresh</button>
        {loading && <span style={{ marginLeft: 10 }}>Loading...</span>}
      </div>

      {error && <div style={{ color: "red" }}>Error: {error}</div>}

      {invoices.length === 0 && !loading ? (
        <div>No invoices found.</div>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left", padding: "6px" }}>Date</th>
              <th style={{ textAlign: "left", padding: "6px" }}>Customer</th>
              <th style={{ textAlign: "right", padding: "6px" }}>Grand Total</th>
              <th style={{ padding: "6px" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map(inv => (
              <React.Fragment key={inv.id}>
                <tr>
                  <td style={{ padding: "6px" }}>{inv.date}</td>
                  <td style={{ padding: "6px" }}>{inv.custname}</td>
                  <td style={{ padding: "6px", textAlign: "right" }}>{inv.grandtotal}</td>
                  <td style={{ padding: "6px" }}>
                    <a href={'http://localhost:8000/api/invoices/'+inv.id+'/'} target="_blank" rel="noopener noreferrer">Download</a>
                  </td>
                </tr>

                {expandedId === inv.id && (
                  <tr>
                    <td colSpan={6} style={{ padding: "6px" }}>
                      <div>
                        <strong>Items</strong>
                        <table style={{ width: "100%", marginTop: "6px", borderCollapse: "collapse" }}>
                          <thead>
                            <tr>
                              <th style={{ textAlign: "left", padding: "4px" }}>Item</th>
                              <th style={{ textAlign: "right", padding: "4px" }}>Qty</th>
                              <th style={{ textAlign: "right", padding: "4px" }}>Amount</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(inv.items || []).map((it, idx) => (
                              <tr key={idx}>
                                <td style={{ padding: "4px" }}>{(it.item && it.item.itemname) || it.itemname || it.item}</td>
                                <td style={{ padding: "4px", textAlign: "right" }}>{it.qty}</td>
                                <td style={{ padding: "4px", textAlign: "right" }}>{it.amount}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default InvoiceList;
