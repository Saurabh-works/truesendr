import React, { useEffect, useState, useRef, useCallback } from "react";
import grapesjs from "grapesjs";
import "grapesjs/dist/css/grapes.min.css";
import grapesjsPresetNewsletter from "grapesjs-preset-newsletter";
import axios from "axios";
import TemplateDropdown from "./TemplateDropdown";

const BASE_URL = process.env.REACT_APP_API_URL;

// ✅ Register the plugin once
if (!grapesjs.plugins.get("gjs-preset-newsletter")) {
  grapesjs.plugins.add("gjs-preset-newsletter", grapesjsPresetNewsletter);
}

const MailPreview = ({ onUse }) => {
  const [templates, setTemplates] = useState([]);
  const [editorVisible, setEditorVisible] = useState(false);
  const [currentTemplate, setCurrentTemplate] = useState(null);
  const editorRef = useRef(null);
  // const [previewHtml, setPreviewHtml] = useState(null);
  // const [showPreview, setShowPreview] = useState(false);

  const axiosConfig = {
    headers: { "ngrok-skip-browser-warning": "true" },
  };

  // const handlePreview = (template) => {
  //   setPreviewHtml(template.html); // You saved HTML during template creation
  //   setShowPreview(true);
  // };

  // const closePreview = () => {
  //   setShowPreview(false);
  //   setPreviewHtml(null);
  // };

  // ✅ Fetch templates from server
  const fetchTemplates = useCallback(async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/preview`, axiosConfig);
      setTemplates(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching templates:", err);
      setTemplates([]);
    }
  }, []);

  // ✅ Run once on mount to fetch templates
  useEffect(() => {
    fetchTemplates();

    return () => {
      if (editorRef.current) {
        editorRef.current.destroy();
        editorRef.current = null;
      }
    };
  }, [fetchTemplates]);

  // ✅ Open GrapesJS editor (create or edit)
  const openEditor = (template = null) => {
    setEditorVisible(true);
    setCurrentTemplate(template);

    setTimeout(() => {
      if (editorRef.current) {
        editorRef.current.destroy();
        editorRef.current = null;
      }

      const editor = grapesjs.init({
        container: "#gjs",
        fromElement: false,
        height: "700px",
        width: "auto",
        storageManager: false,
        plugins: ["gjs-preset-newsletter"],
      });

      if (template) {
        editor.setComponents(template.html || "");
        editor.setStyle(template.css || "");
      }

      editorRef.current = editor;
    }, 0);
  };

  // ✅ Save new or edited template
  const saveTemplate = async () => {
    const html = editorRef.current.getHtml();
    const css = editorRef.current.getCss();

    try {
      if (currentTemplate?._id) {
        await axios.put(
          `${BASE_URL}/api/preview/${currentTemplate._id}`,
          { html, css },
          axiosConfig
        );
      } else {
        const name = prompt("Enter template name:");
        if (!name) return;
        await axios.post(
          `${BASE_URL}/api/preview`,
          { name, html, css },
          axiosConfig
        );
      }

      setEditorVisible(false);
      fetchTemplates();
    } catch (err) {
      console.error("Error saving template:", err);
    }
  };

  // ✅ Duplicate template
  const duplicateTemplate = async (id) => {
    const name = prompt("Enter name for duplicated template:");
    if (!name) return;

    try {
      await axios.post(
        `${BASE_URL}/api/preview/${id}/duplicate`,
        { name },
        axiosConfig
      );
      fetchTemplates();
    } catch (err) {
      console.error("Error duplicating template:", err);
    }
  };

  // ✅ DELETE template
  const deleteTemplate = async (id) => {
    if (!window.confirm("Are you sure you want to delete this template?"))
      return;

    try {
      await axios.delete(`${BASE_URL}/api/preview/${id}`, axiosConfig);
      fetchTemplates();
    } catch (err) {
      console.error("Error deleting template:", err);
    }
  };

  // ✅ RENAME template
  const renameTemplate = async (id) => {
    const newName = prompt("Enter new template name:");
    if (!newName) return;

    try {
      await axios.patch(
        `${BASE_URL}/api/preview/${id}/rename`,
        { name: newName },
        axiosConfig
      );
      fetchTemplates();
    } catch (err) {
      console.error("Error renaming template:", err);
    }
  };

  return (
    <div style={{ marginTop: "10px" }}>
      <h1 style={{color:"black", marginBottom:"10px"}}>Email Templates</h1>
      {editorVisible ? (
        <div>
          <div id="gjs" />
          <button onClick={saveTemplate}>💾 Save</button>
          <button onClick={() => setEditorVisible(false)}>❌ Cancel</button>
        </div>
      ) : (
        <div>
          <button onClick={() => openEditor()}>➕ Create New Template</button>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "20px",
              marginTop: "20px",
            }}
          >
            {templates.map((t) => (
              <div
                key={t._id + t.name}
                style={{
                  border: "1px solid #ccc",
                  padding: 10,
                  width: "300px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  background: "#fafafa",
                }}
              >
                <div
                  // dangerouslySetInnerHTML={{ __html: t.html }}
                  dangerouslySetInnerHTML={{ __html: t.html.replace(/{{firstName}}/g, "Saurabh") }}
                  style={{
                    height: "200px",
                    overflow: "auto",
                    border: "1px solid #eee",
                  }}
                />

                {/* ✅ Template Name - clearly visible below preview */}
                <div
                  style={{
                    textAlign: "center",
                    fontWeight: "bold",
                    marginTop: 10,
                    fontSize: "16px",
                    color: "#333",
                  }}
                >
                  📌 {t.name || "Untitled Template"}
                </div>

                {/* ✅ Buttons */}
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    flexWrap: "wrap",
                    marginTop: 10,
                    justifyContent: "center",
                  }}
                >
                  {/* <button onClick={() => handlePreview(t)}>🔍 Preview</button> */}
                  <button onClick={() => openEditor(t)}>✏️ Edit</button>
                  <button onClick={() => duplicateTemplate(t._id)}>
                    📄 Duplicate
                  </button>
                  <button onClick={() => renameTemplate(t._id)}>
                    📝 Rename
                  </button>
                  <button onClick={() => deleteTemplate(t._id)}>
                    🗑️ Delete
                  </button>
                  <button onClick={() => onUse(t)}>📩 Use</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MailPreview;
