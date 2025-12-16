// import React from 'react';

function TestApp() {
  return (
    <div style={{ 
      padding: '50px', 
      backgroundColor: 'white', 
      margin: '50px',
      border: '2px solid red',
      fontSize: '24px',
      color: 'black'
    }}>
      <h1>TEST: React is working!</h1>
      <p>If you can see this, React is rendering correctly.</p>
      <p>Time: {new Date().toLocaleTimeString()}</p>
    </div>
  );
}

export default TestApp;