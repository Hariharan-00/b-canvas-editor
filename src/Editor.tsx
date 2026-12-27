import { useEffect, useRef, useState } from "react";
import {
  A4_PAGE_HEIGHT,
  bCanvasSchema,
  createEditor,
  createPage,
  derivePageStates,
  insertImage,
  insertModel3D,
  insertVideo,
  setAlignment,
  setColor,
  setFontFamily,
  setFontSize,
  setHeadingLevel,
  setMediaAlignment,
  toggleBold,
  toggleItalic,
  toggleStrike,
  toggleUnderline,
  type Model3DShape,
  type PageState,
  type TextAlignment,
} from "b-canvas";
import { ColorPicker } from "./ColorPicker";

function createInitialDoc() {
  const s = bCanvasSchema;
  return s.node("doc", null, [
    s.node("page", null, [
      s.node("paragraph", { level: 1, align: "left" }, [
        s.text("Thanjavur Periya Kovil, The Great Living Chola Temple"),
      ]),
      s.node("paragraph", { level: 2, align: "left" }, [
        s.text("Introduction and Historical Background"),
      ]),
      s.node("paragraph", { level: 0, align: "left" }, [
        s.text(
          "Thanjavur Periya Kovil, also known as Brihadeeswarar Temple, stands as one of the grandest architectural marvels in India. Located in Thanjavur, Tamil Nadu, this magnificent ",
        ),
        s.text("temple was built by Raja Raja Chola I", [
          s.marks.textColor.create({ color: "#b91c1c" }),
        ]),
        s.text(
          " in 1010 CE during the height of the Chola Empire's power and glory. It is dedicated to Lord Shiva, worshipped here as Brihadeeswarar or Peruvudaiyar, meaning \"the Great Lord.\"",
        ),
      ]),
      s.node("paragraph", { level: 0, align: "left" }, [
        s.text(
          "The temple is a UNESCO World Heritage Site, part of the \"Great Living Chola Temples.\" Even after more than a thousand years, it continues to inspire architects, historians, and devotees from around the world.",
        ),
      ]),
    ]),
  ]);
}

function Editor() {
  const editorElement = useRef<HTMLDivElement>(null);
  const editorInstance = useRef<ReturnType<typeof createEditor> | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const [isPreview, setIsPreview] = useState(false);
  const [showTools, setShowTools] = useState(false);
  const [showPages, setShowPages] = useState(false);
  const [columns, setColumns] = useState<1 | 2>(1);
  const [fontSize, setFontSizeState] = useState(23);
  const [textColor, setTextColor] = useState("#E66666");
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [pages, setPages] = useState<PageState[]>([]);
  const [show3dModal, setShow3dModal] = useState(false);
  const [modelName, setModelName] = useState("Temple Pillar 3D");
  const [modelShape, setModelShape] = useState<Model3DShape>("cube");
  const [modelColor, setModelColor] = useState("#4f46e5");

  useEffect(() => {
    if (!editorElement.current) return;

    const editor = createEditor({
      element: editorElement.current,
      doc: createInitialDoc(),
      maxHeight: A4_PAGE_HEIGHT,
      onStateChange: (nextState) => {
        setPages(
          derivePageStates(nextState.doc, bCanvasSchema, {
            maxHeight: A4_PAGE_HEIGHT,
          }),
        );
      },
    });

    editorInstance.current = editor;
    setPages(
      derivePageStates(editor.getDoc(), bCanvasSchema, {
        maxHeight: A4_PAGE_HEIGHT,
      }),
    );

    return () => {
      editorInstance.current = null;
      editor.destroy();
    };
  }, []);

  useEffect(() => {
    editorInstance.current?.view.setProps({ editable: () => !isPreview });
  }, [isPreview]);

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        editorInstance.current?.exec(
          insertImage({
            src: reader.result,
            alt: file.name,
            width: 420,
            height: 260,
          }),
        );
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleVideoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      editorInstance.current?.exec(
        insertVideo({ src: url, width: 460, height: 260 }),
      );
      e.target.value = "";
      return;
    }
  };

  const handleInsertVideo = () => {
    videoInputRef.current?.click();
  };

  const handleInsert3D = () => {
    editorInstance.current?.exec(
      insertModel3D({
        name: modelName || "3D Object",
        shape: modelShape,
        color: modelColor,
        width: 420,
        height: 260,
      }),
    );
    setShow3dModal(false);
  };

  const handleAlignment = (alignment: TextAlignment) => {
    editorInstance.current?.exec(setAlignment(alignment));
  };

  const handleMediaAlign = (alignment: "left" | "center" | "right") => {
    editorInstance.current?.exec(setMediaAlignment(alignment));
    editorInstance.current?.exec(setAlignment(alignment));
  };

  const handleColorSelect = (hex: string) => {
    setTextColor(hex);
    editorInstance.current?.exec(setColor(hex));
  };

  const handleFontSizeStep = (delta: number) => {
    const next = Math.max(8, Math.min(96, fontSize + delta));
    setFontSizeState(next);
    editorInstance.current?.exec(setFontSize(next));
  };

  const handleAddPage = () => {
    const editor = editorInstance.current;
    if (!editor) return;
    const state = editor.getState();
    const newPage = createPage(bCanvasSchema, undefined, { manualBreak: true });
    editor.view.dispatch(state.tr.insert(state.doc.content.size, newPage));
    editor.view.focus();
  };

  return (
    <div className={`app-layout ${isPreview ? "preview-mode" : ""}`}>
      {!isPreview && (
        <aside className={`tools-panel ${showTools ? "mobile-open" : ""}`}>
          <div className="panel-heading">
            <h2>Editor Tools</h2>
            <button
              className="mobile-close"
              onClick={() => setShowTools(false)}
              type="button"
            >
              ×
            </button>
          </div>

          <section className="tool-section">
            <h3>Page Layout</h3>
            <button
              className={`tool-button ${columns === 1 ? "active-layout" : ""}`}
              type="button"
              onClick={() => setColumns(1)}
            >
              ▯ <span>One column</span>
            </button>
            <button
              className={`tool-button ${columns === 2 ? "active-layout" : ""}`}
              type="button"
              onClick={() => setColumns(2)}
            >
              ▥ <span>Two Columns</span>
            </button>
          </section>

          <section className="tool-section">
            <h3>Text tool</h3>

            <div className="control-row">
              <select
                aria-label="Text style"
                defaultValue="1"
                onChange={(e) =>
                  editorInstance.current?.exec(
                    setHeadingLevel(Number(e.target.value) as 0 | 1 | 2 | 3),
                  )
                }
              >
                <option value="0">Paragraph</option>
                <option value="1">Heading 1</option>
                <option value="2">Heading 2</option>
                <option value="3">Heading 3</option>
              </select>

              <select
                aria-label="Font family"
                defaultValue="DM Sans"
                onChange={(e) =>
                  editorInstance.current?.exec(setFontFamily(e.target.value))
                }
              >
                <option value="DM Sans">DM Sans</option>
                <option value="Inter">Inter</option>
                <option value="Irish Grover">Irish Grover</option>
                <option value="Island Moments">Island Moments</option>
              </select>
            </div>

            <div className="control-row">
              <div className="format-control">
                <button type="button" onClick={() => handleFontSizeStep(-1)}>
                  −
                </button>
                <span>{fontSize}</span>
                <button type="button" onClick={() => handleFontSizeStep(1)}>
                  +
                </button>
              </div>

              <div className="format-control">
                <button
                  type="button"
                  title="Align Left"
                  onClick={() => handleAlignment("left")}
                >
                  ≡
                </button>
                <button
                  type="button"
                  title="Align Center"
                  onClick={() => handleAlignment("center")}
                >
                  ≣
                </button>
                <button
                  type="button"
                  title="Align Right"
                  onClick={() => handleAlignment("right")}
                >
                  ⫸
                </button>
                <button
                  type="button"
                  title="Justify"
                  onClick={() => handleAlignment("justify")}
                >
                  ▤
                </button>
              </div>
            </div>

            <div className="control-row" style={{ position: "relative" }}>
              <div className="format-control text-format">
                <button
                  type="button"
                  onClick={() => editorInstance.current?.exec(toggleBold)}
                  title="Bold"
                >
                  <b>B</b>
                </button>
                <button
                  type="button"
                  onClick={() => editorInstance.current?.exec(toggleItalic)}
                  title="Italic"
                >
                  <i>I</i>
                </button>
                <button
                  type="button"
                  onClick={() => editorInstance.current?.exec(toggleUnderline)}
                  title="Underline"
                >
                  <u>U</u>
                </button>
                <button
                  type="button"
                  onClick={() => editorInstance.current?.exec(toggleStrike)}
                  title="Strikethrough"
                >
                  <s>S</s>
                </button>
              </div>

              <button
                className="color-control"
                type="button"
                onClick={() => setShowColorPicker((v) => !v)}
              >
                <span
                  className="color-swatch"
                  style={{ background: textColor }}
                />
                {textColor.replace("#", "").toUpperCase()}
              </button>

              <button className="opacity-control" type="button">
                100%
              </button>

              {showColorPicker && (
                <ColorPicker
                  color={textColor}
                  onChange={handleColorSelect}
                  onClose={() => setShowColorPicker(false)}
                />
              )}
            </div>
          </section>

          <section className="tool-section">
            <h3>Position</h3>
            <div className="control-row">
              <div className="format-control">
                <button type="button" onClick={() => handleMediaAlign("left")}>
                  ⇤
                </button>
                <button type="button" onClick={() => handleMediaAlign("center")}>
                  ↔
                </button>
                <button type="button" onClick={() => handleMediaAlign("right")}>
                  ⇥
                </button>
              </div>
              <div className="format-control">
                <button type="button">↑</button>
                <button type="button">↕</button>
                <button type="button">↓</button>
              </div>
            </div>
          </section>

          <section className="tool-section">
            <h3>Image</h3>
            <button
              className="upload-button"
              onClick={() => imageInputRef.current?.click()}
              type="button"
            >
              <span className="upload-icon">▧</span>
              Import
            </button>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleImageFile}
            />
          </section>

          <section className="tool-section">
            <h3>Video</h3>
            <button
              className="tool-button media-button"
              onClick={handleInsertVideo}
              type="button"
            >
              + Video
            </button>
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              hidden
              onChange={handleVideoFile}
            />
          </section>

          <section className="tool-section">
            <h3>3D Object</h3>
            <button
              className="upload-button object-button"
              onClick={() => setShow3dModal(true)}
              type="button"
            >
              <span className="upload-icon">◇</span>
              Object
            </button>
          </section>
        </aside>
      )}

      <main className="workspace">
        {!isPreview && (
          <div className="mobile-toolbar">
            <button type="button" onClick={() => setShowTools(true)}>
              ☰ Tools
            </button>
            <button type="button" onClick={() => setShowPages(true)}>
              Pages
            </button>
          </div>
        )}

        <div className="document-scroll">
          <div
            className={`document-page ${columns === 2 ? "two-columns" : ""}`}
          >
            <div className="document-header">
              <div className="document-location">
                <span>♟ Coimbatore</span>
                <span>20°C</span>
              </div>
            </div>

            <div ref={editorElement} className="editor-area" />
          </div>

          {!isPreview && (
            <button
              className="add-page-button"
              type="button"
              onClick={handleAddPage}
            >
              + Add Page
            </button>
          )}
        </div>
      </main>

      {!isPreview && (
        <aside className={`preview-panel ${showPages ? "mobile-open" : ""}`}>
          <button
            className="preview-button"
            type="button"
            onClick={() => setIsPreview(true)}
          >
            ▷ Preview
          </button>

          <button
            className="mobile-close"
            onClick={() => setShowPages(false)}
            type="button"
          >
            ×
          </button>

          {pages.map((page) => (
            <div key={page.id} className="page-thumbnail">
              <span className="thumbnail-location">
                Page {page.pageNumber}
              </span>
              <div
                className="thumbnail-live-html"
                dangerouslySetInnerHTML={{ __html: page.html }}
              />
            </div>
          ))}
        </aside>
      )}

      {isPreview && (
        <div className="preview-exit">
          <button type="button" onClick={() => setIsPreview(false)}>
            ↪ Exit preview
          </button>
        </div>
      )}

      {show3dModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3>Insert 3D Object</h3>
            <label>
              Name
              <input
                type="text"
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
              />
            </label>
            <label>
              Shape
              <select
                value={modelShape}
                onChange={(e) => setModelShape(e.target.value as Model3DShape)}
              >
                <option value="cube">Cube</option>
                <option value="pyramid">Pyramid</option>
                <option value="octahedron">Octahedron</option>
              </select>
            </label>
            <label>
              Color
              <input
                type="color"
                value={modelColor}
                onChange={(e) => setModelColor(e.target.value)}
              />
            </label>
            <div className="modal-actions">
              <button type="button" onClick={() => setShow3dModal(false)}>
                Cancel
              </button>
              <button type="button" onClick={handleInsert3D}>
                Insert
              </button>
            </div>
          </div>
        </div>
      )}

      {showTools && (
        <button
          className="mobile-backdrop"
          aria-label="Close tools panel"
          onClick={() => setShowTools(false)}
          type="button"
        />
      )}

      {showPages && (
        <button
          className="mobile-backdrop"
          aria-label="Close pages panel"
          onClick={() => setShowPages(false)}
          type="button"
        />
      )}
    </div>
  );
}

export default Editor;
