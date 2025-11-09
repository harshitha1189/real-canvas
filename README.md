# Collaborative Canvas

A real-time collaborative drawing application built with Node.js, Socket.io, and vanilla JavaScript.

## Setup Instructions

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

3. Open your browser and navigate to:
```
http://localhost:3000
```

The application should work immediately without additional setup.

## Testing with Multiple Users

1. Start the server using `npm start`
2. Open multiple browser windows or tabs
3. Navigate to `http://localhost:3000` in each window
4. Each window represents a different user
5. Draw on one canvas and see it appear in real-time on all other canvases
6. Test undo/redo functionality - it works globally across all users
7. Test the user list - you should see all online users with unique colors

## Features

- **Real-time Drawing**: See other users' drawings as they draw
- **Multiple Tools**: Brush, eraser, fill, rectangle, circle
- **Color Picker**: Choose any color for your drawings
- **Adjustable Stroke Width**: Control the thickness of your strokes
- **Global Undo/Redo**: Undo and redo operations work across all users
- **User Management**: See who's online with unique color indicators
- **Cursor Tracking**: See where other users are drawing
- **Touch Support**: Works on mobile devices

## Known Limitations

- Canvas state is not persisted between server restarts
- No user authentication - users are identified by socket ID
- Maximum history size is limited to prevent memory issues
- No room system - all users share a single canvas (can be extended)
- Canvas size is fixed to container dimensions

## Time Spent

Approximately 8-10 hours including:
- Architecture design and planning
- Core drawing functionality
- WebSocket implementation
- Real-time synchronization
- Undo/redo system
- UI/UX implementation
- Testing and debugging

## Browser Compatibility

Works on modern browsers:
- Chrome (recommended)
- Firefox
- Safari
- Edge

## Architecture

See `ARCHITECTURE.md` for detailed technical documentation.

