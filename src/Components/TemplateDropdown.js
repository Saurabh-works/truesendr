// src/components/TemplateDropdown.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL;

const TemplateDropdown = ({ onSelect }) => {
  const [templates, setTemplates] = useState([]);

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/api/preview`, {
          headers: { "ngrok-skip-browser-warning": "true" }
        });
        setTemplates(res.data || []);
      } catch (err) {
        console.error('Failed to load templates', err);
      }
    };
    fetchTemplates();
  }, []);

  return (
    <select onChange={e => {
      const selected = templates.find(t => t._id === e.target.value);
      onSelect(selected);
    }}>
      <option value="">Select Template</option>
      {templates.map(t => (
        <option key={t._id} value={t._id}>
          {t.name}
        </option>
      ))}
    </select>
  );
};

export default TemplateDropdown;
