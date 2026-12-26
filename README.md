# B-Canvas React Editor

A React-based rich text editor built using the custom B-Canvas package.

## Features

- Bold, Italic, Underline and Strikethrough
- Text alignment (Left, Center, Right)
- Text color customization
- Image insertion
- Video insertion
- 3D model insertion and preview
- Editor preview mode

## Tech Stack

- React
- TypeScript
- Vite
- CSS
- B-Canvas (Custom Editor Package)

## Project Structure

This project requires two separate repositories:

```text
frontend-hiring/
├── b-canvas/
│   └── B-Canvas package
└── b-canvas-editor/
    └── b-canvas-editor/
        └── React application
```

## Prerequisites

- Node.js
- npm
- Git

## Installation and Setup

### 1. Clone the B-Canvas package

```bash
git clone YOUR_BCANVAS_REPOSITORY_URL b-canvas
```

### 2. Clone the React application

```bash
git clone YOUR_REACT_REPOSITORY_URL b-canvas-editor/b-canvas-editor
```

### 3. Build the B-Canvas package

```bash
cd b-canvas
npm install
npm run build
```

### 4. Install React dependencies

```bash
cd ../b-canvas-editor/b-canvas-editor
npm install
```

### 5. Run the application

```bash
npm run dev
```

Open the local URL displayed in the terminal.

## Important Note

The React application uses the local B-Canvas package through the dependency:

```json
"b-canvas": "file:../../b-canvas"
```

Both repositories must be cloned into the folder structure described above.

