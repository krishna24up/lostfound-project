import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL;

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    itemName: "",
    description: "",
    location: "",
    type: ""
  });
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState(null);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  /* ================= GET ITEMS ================= */
  const getItems = async () => {
    try {
      const res = await axios.get(`${API}/api/items`);
      setItems(res.data);
    } catch {
      alert("Error fetching items");
    }
  };

  /* ================= ADD / UPDATE ================= */
  const addItem = async () => {
    try {
      if (editId) {
        // UPDATE
        await axios.put(
          `${API}/api/items/${editId}`,
          form,
          { headers: { token } }
        );
        setEditId(null);
      } else {
        // ADD
        await axios.post(
          `${API}/api/items`,
          form,
          { headers: { token } }
        );
      }

      // reset form
      setForm({
        itemName: "",
        description: "",
        location: "",
        type: ""
      });

      getItems();
    } catch {
      alert("Error saving item");
    }
  };

  /* ================= DELETE ================= */
  const deleteItem = async (id) => {
    try {
      await axios.delete(`${API}/api/items/${id}`, {
        headers: { token }
      });
      getItems();
    } catch {
      alert("Error deleting item");
    }
  };

  /* ================= EDIT ================= */
  const editItem = (item) => {
    setForm(item);
    setEditId(item._id);
  };

  /* ================= SEARCH ================= */
  const searchItem = async () => {
    try {
      const res = await axios.get(
        `${API}/api/items/search?name=${search}`
      );
      setItems(res.data);
    } catch {
      alert("Search error");
    }
  };

  /* ================= LOGOUT ================= */
  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  useEffect(() => {
    getItems();
  }, []);

  return (
    <div>
      <h2>Dashboard</h2>

      {/* FORM */}
      <input
        placeholder="Item Name"
        value={form.itemName}
        onChange={(e) =>
          setForm({ ...form, itemName: e.target.value })
        }
      />

      <input
        placeholder="Description"
        value={form.description}
        onChange={(e) =>
          setForm({ ...form, description: e.target.value })
        }
      />

      <input
        placeholder="Location"
        value={form.location}
        onChange={(e) =>
          setForm({ ...form, location: e.target.value })
        }
      />

      <input
        placeholder="Type (Lost/Found)"
        value={form.type}
        onChange={(e) =>
          setForm({ ...form, type: e.target.value })
        }
      />

      <button onClick={addItem}>
        {editId ? "Update Item" : "Add Item"}
      </button>

      <hr />

      {/* SEARCH */}
      <input
        placeholder="Search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <button onClick={searchItem}>Search</button>

      <hr />

      {/* LIST */}
      {items.map((i) => (
        <div key={i._id} style={{ border: "1px solid black", margin: "10px", padding: "10px" }}>
          <p><b>{i.itemName}</b></p>
          <p>{i.description}</p>
          <p>{i.location}</p>
          <p>{i.type}</p>

          <button onClick={() => editItem(i)}>Edit</button>
          <button onClick={() => deleteItem(i._id)}>Delete</button>
        </div>
      ))}

      <hr />

      <button onClick={logout}>Logout</button>
    </div>
  );
}