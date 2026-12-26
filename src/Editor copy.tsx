import { useEffect, useRef, useState } from "react";
import { createEditor, insertImage, insertVideo, insertModel3D, setAlignment, setColor, toggleBold, toggleItalic, toggleUnderline, toggleStrike, } from "b-canvas";

function Editor() {
  const editorElement = useRef<HTMLDivElement>(null);
  const editorInstance = useRef<ReturnType<typeof createEditor> | null>(null);

  const [isPreview, setIsPreview] = useState(false);
  const [showTools, setShowTools] = useState(false);
  const [showPages, setShowPages] = useState(false);

  useEffect(() => {
    if (!editorElement.current) return;

    const editor = createEditor({
      element: editorElement.current,
      initialText:
        "Thanjavur Periya Kovil, The Great Living Chola Temple\n\nIntroduction and Historical Background\n\nThanjavur Periya Kovil, also known as Brihadeeswarar Temple, stands as one of the grandest architectural marvels in India. Located in Thanjavur, Tamil Nadu, this magnificent temple was built by Raja Raja Chola I in 1010 CE during the height of the Chola Empire's power and glory.\n\nThe temple is a UNESCO World Heritage Site, part of the Great Living Chola Temples. Even after more than a thousand years, it continues to inspire architects, historians, and devotees from around the world.",
    });

    editorInstance.current = editor;

    return () => {
      editorInstance.current = null;
      editor.destroy();
    };
  }, []);

  const handleInsertImage = () => {
    const imageUrl = prompt("Enter image URL:");
    if (!imageUrl) return;

    editorInstance.current?.exec(
      insertImage({
        src: imageUrl,
        alt: "Inserted image",
        width: 300,
        height: 200,
      }),
    );
  };

  const handleInsertVideo = () => {
    const videoUrl = prompt("Enter video URL:");
    if (!videoUrl) return;

    editorInstance.current?.exec(
      insertVideo({
        src: videoUrl,
        width: 500,
        height: 300,
      }),
    );
  };

  const handleInsert3D = () => {
    const modelUrl = prompt("Enter 3D viewer embed URL:");
    if (!modelUrl) return;

    editorInstance.current?.exec(
      insertModel3D({
        src: modelUrl,
        alt: "Demo 3D model",
        width: 500,
        height: 350,
      }),
    );
  };

  const handleAlignment = (
    alignment: "left" | "center" | "right",
  ) => {
    const command = setAlignment(alignment);
    editorInstance.current?.exec(command);
  };

  const handleTextColor = () => {
    const color = prompt("Enter text color (example: #E66666):");

    if (!color) return;

    const command = setColor(color);
    editorInstance.current?.exec(command);
  };

  const handleBold = () => {
    editorInstance.current?.exec(toggleBold());
  };

  const handleItalic = () => {
    editorInstance.current?.exec(toggleItalic());
  };

  const handleUnderline = () => {
    editorInstance.current?.exec(toggleUnderline());
  };

  const handleStrike = () => {
    editorInstance.current?.exec(toggleStrike());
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
            <button className="tool-button" type="button">
              ▯ <span>One column</span>
            </button>
            <button className="tool-button" type="button">
              ▥ <span>Two Columns</span>
            </button>
          </section>

          <section className="tool-section">
            <h3>Text tool</h3>

            <div className="control-row">
              <select aria-label="Text style" defaultValue="Heading">
                <option>Heading</option>
                <option>Paragraph</option>
                <option>Subheading</option>
              </select>

              <select aria-label="Font family" defaultValue="DM Sans">
                <option>DM Sans</option>
                <option>Arial</option>
                <option>Georgia</option>
              </select>
            </div>

            <div className="control-row">
              <div className="format-control">
                <button type="button">−</button>
                <span>23</span>
                <button type="button">+</button>
              </div>

              <div className="format-control">
                <button
                  type="button"
                  title="Align Left"
                  onClick={() => handleAlignment("left")}
                >
                  ☰
                </button>

                <button
                  type="button"
                  title="Align Center"
                  onClick={() => handleAlignment("center")}
                >
                  ☷
                </button>

                <button
                  type="button"
                  title="Align Right"
                  onClick={() => handleAlignment("right")}
                >
                  ☰
                </button>
              </div>
            </div>

            <div className="control-row">

              <div className="format-control text-format">
                <button type="button" onClick={handleBold} title="Bold">
                  <b>B</b>
                </button>

                <button type="button" onClick={handleItalic} title="Italic">
                  <i>i</i>
                </button>

                <button type="button" onClick={handleUnderline} title="Underline">
                  <u>U</u>
                </button>

                <button type="button" onClick={handleStrike} title="Strikethrough">
                  <s>S</s>
                </button>
              </div>


              <button
                className="color-control"
                type="button"
                onClick={handleTextColor}
              >
                <span className="color-swatch" />
                Color
              </button>

              <button className="opacity-control" type="button">
                100%
              </button>
            </div>
          </section>

          <section className="tool-section">
            <h3>Position</h3>
            <div className="control-row">
              <div className="format-control">
                <button type="button">☷</button>
                <button type="button">↔</button>
                <button type="button">☷</button>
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
              onClick={handleInsertImage}
              type="button"
            >
              <span className="upload-icon">▧</span>
              Import
            </button>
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
          </section>

          <section className="tool-section">
            <h3>3D Object</h3>
            <button
              className="upload-button object-button"
              onClick={handleInsert3D}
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
          <div className="document-page">
            <div className="document-header">
              <div className="document-location">
                <span>♟ Coimbatore</span>
                <span>20°C</span>
              </div>
            </div>

            <div ref={editorElement} className="editor-area" />

            <div className="page-number">1</div>
          </div>

          {!isPreview && (
            <button className="add-page-button" type="button" disabled>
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

          <div className="page-thumbnail">
            <span className="thumbnail-location">♟ Coimbatore · 20°C</span>
            <h4>Thanjavur Periya Kovil</h4>
            <p>Introduction and Historical Background</p>
            <div className="thumbnail-image">Temple image</div>
            <div className="thumbnail-lines" />
            <div className="thumbnail-lines" />
            <div className="thumbnail-lines short" />
          </div>

          <div className="page-thumbnail">
            <span className="thumbnail-location">♟ Coimbatore · 20°C</span>
            <h4>Thanjavur Periya Kovil</h4>
            <p>Introduction and Historical Background</p>
            <div className="thumbnail-image">Temple image</div>
            <div className="thumbnail-lines" />
            <div className="thumbnail-lines" />
            <div className="thumbnail-lines short" />
          </div>
        </aside>
      )}

      {isPreview && (
        <div className="preview-exit">
          <button type="button" onClick={() => setIsPreview(false)}>
            ↪ Exit preview
          </button>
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