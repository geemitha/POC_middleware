import { useState } from "react";

const initialForm = {
  origin_suburb: "",
  origin_postcode: "3000",
  destination_suburb: "",
  destination_postcode: "2000",
  weight_kg: 5,
  hasDimensions: false,
  length: "",
  width: "",
  height: ""
};

export default function App() {
  const [form, setForm] = useState(initialForm);
  const [originSuburbs, setOriginSuburbs] = useState([]);
  const [destinationSuburbs, setDestinationSuburbs] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function updateField(e) {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  }

  async function lookupOriginPostcode() {
    if (!form.origin_postcode || form.origin_postcode.length !== 4) {
      setOriginSuburbs([]);
      setForm((prev) => ({ ...prev, origin_suburb: "" }));
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:5000/api/postcode-search?postcode=${form.origin_postcode}`
      );

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || "Origin postcode lookup failed");
      }

      const suburbs = result.suburbs || [];
      setOriginSuburbs(suburbs);

      if (suburbs.length === 1) {
        setForm((prev) => ({
          ...prev,
          origin_suburb: suburbs[0].suburb
        }));
      } else {
        setForm((prev) => ({
          ...prev,
          origin_suburb: ""
        }));
      }
    } catch (err) {
      setOriginSuburbs([]);
      setForm((prev) => ({ ...prev, origin_suburb: "" }));
      setError(err.message);
    }
  }

  async function lookupDestinationPostcode() {
    if (!form.destination_postcode || form.destination_postcode.length !== 4) {
      setDestinationSuburbs([]);
      setForm((prev) => ({ ...prev, destination_suburb: "" }));
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:5000/api/postcode-search?postcode=${form.destination_postcode}`
      );

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || "Destination postcode lookup failed");
      }

      const suburbs = result.suburbs || [];
      setDestinationSuburbs(suburbs);

      if (suburbs.length === 1) {
        setForm((prev) => ({
          ...prev,
          destination_suburb: suburbs[0].suburb
        }));
      } else {
        setForm((prev) => ({
          ...prev,
          destination_suburb: ""
        }));
      }
    } catch (err) {
      setDestinationSuburbs([]);
      setForm((prev) => ({ ...prev, destination_suburb: "" }));
      setError(err.message);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setData(null);

    try {
      if (!form.origin_suburb) {
        throw new Error("Please select an origin suburb.");
      }

      if (!form.destination_suburb) {
        throw new Error("Please select a destination suburb.");
      }

      const payload = {
        origin_suburb: form.origin_suburb,
        origin_postcode: form.origin_postcode,
        destination_suburb: form.destination_suburb,
        destination_postcode: form.destination_postcode,
        weight_kg: Number(form.weight_kg)
      };

      if (form.hasDimensions) {
        if (!(form.length && form.width && form.height)) {
          throw new Error(
            "Please enter length, width and height, or untick parcel dimensions."
          );
        }

        payload.dimensions_cm = {
          length: Number(form.length),
          width: Number(form.width),
          height: Number(form.height)
        };
      }

      const response = await fetch("http://localhost:5000/api/quotes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Something went wrong");
      }

      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <h1>Shipping Rate Widget</h1>
      <p>Compare shipping options and highlight the cheapest result.</p>

      <form onSubmit={handleSubmit} className="form">
        <input
          name="origin_postcode"
          value={form.origin_postcode}
          onChange={updateField}
          onBlur={lookupOriginPostcode}
          placeholder="Origin postcode"
        />

        <select
          name="origin_suburb"
          value={form.origin_suburb}
          onChange={updateField}
        >
          <option value="">Select origin suburb</option>
          {originSuburbs.map((item, i) => (
            <option key={`${item.suburb}-${item.state}-${i}`} value={item.suburb}>
              {item.suburb} ({item.state})
            </option>
          ))}
        </select>

        <input
          name="destination_postcode"
          value={form.destination_postcode}
          onChange={updateField}
          onBlur={lookupDestinationPostcode}
          placeholder="Destination postcode"
        />

        <select
          name="destination_suburb"
          value={form.destination_suburb}
          onChange={updateField}
        >
          <option value="">Select destination suburb</option>
          {destinationSuburbs.map((item, i) => (
            <option key={`${item.suburb}-${item.state}-${i}`} value={item.suburb}>
              {item.suburb} ({item.state})
            </option>
          ))}
        </select>

        <input
          name="weight_kg"
          type="number"
          step="0.1"
          value={form.weight_kg}
          onChange={updateField}
          placeholder="Weight (kg)"
        />

        <label className="checkbox-row">
          <input
            name="hasDimensions"
            type="checkbox"
            checked={form.hasDimensions}
            onChange={updateField}
          />
          Add parcel dimensions
        </label>

        {form.hasDimensions && (
          <>
            <input
              name="length"
              type="number"
              value={form.length}
              onChange={updateField}
              placeholder="Length (cm)"
            />
            <input
              name="width"
              type="number"
              value={form.width}
              onChange={updateField}
              placeholder="Width (cm)"
            />
            <input
              name="height"
              type="number"
              value={form.height}
              onChange={updateField}
              placeholder="Height (cm)"
            />
          </>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Loading..." : "Get Rates"}
        </button>
      </form>

      {error && <div className="error">{error}</div>}

      {data?.best_option && (
        <div className="best-card">
          <h2>{data.best_option.label}</h2>
          <p><strong>Provider:</strong> {data.best_option.provider}</p>
          <p><strong>Service:</strong> {data.best_option.service_name}</p>
          <p><strong>Cost:</strong> ${data.best_option.cost.toFixed(2)}</p>
          <p><strong>Estimated Days:</strong> {data.best_option.estimated_days}</p>

          {data.request?.dimensions_cm && (
            <p>
              <strong>Dimensions:</strong>{" "}
              {data.request.dimensions_cm.length} x{" "}
              {data.request.dimensions_cm.width} x{" "}
              {data.request.dimensions_cm.height} cm
            </p>
          )}
        </div>
      )}

      {data?.options?.length > 0 && (
        <div className="results">
          <h2>All Options</h2>
          {data.options.map((option, index) => (
            <div className="card" key={`${option.provider}-${option.service_name}-${index}`}>
              <p><strong>Provider:</strong> {option.provider}</p>
              <p><strong>Service:</strong> {option.service_name}</p>
              <p><strong>Cost:</strong> ${option.cost.toFixed(2)}</p>
              <p><strong>Estimated Days:</strong> {option.estimated_days}</p>
            </div>
          ))}
        </div>
      )}
      {data?.provider_errors?.length > 0 && (
        <div className="error">
          <strong>Provider warnings:</strong>
          <ul>
            {data.provider_errors.map((msg, index) => (
              <li key={index}>{msg}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}