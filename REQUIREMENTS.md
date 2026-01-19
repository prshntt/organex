# Project Requirements

This project is a React application using Vite and Express, running on Node.js.

## System Dependencies
- **Node.js**: v20 or higher is recommended (project specifies v20.16.11 typing).
- **npm**: Comes with Node.js.

## Project Environment
All dependencies are isolated within the `node_modules` directory in this folder.
Deleting `node_modules` removes all installed packages, leaving the environment clean.

## Key Dependencies (Dependencies vs DevDependencies)

### Core Dependencies
- `express` (v5.0.1): Web server framework.
- `react`, `react-dom` (v18.3.1): Frontend UI library.
- `@react-three/fiber`, `@react-three/drei`: 3D rendering libraries.
- `vite` (v5.4.19): Build tool and dev server.

### 3D & Graphics
- `three`: Core 3D library.
- `@react-three/postprocessing`: Visual effects.
- `@react-three/xr`: VR/AR support.

### UI Components
- `@radix-ui/*`: Certified accessible UI primitives.
- `framer-motion`: Animations.
- `tailwindcss`: Utility-first CSS framework.

To install these in a new environment, simply copy the `package.json` and `package-lock.json` files and run:
\`\`\`bash
npm install
\`\`\`
