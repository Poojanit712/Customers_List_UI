import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css'; // You can keep or remove this if not using global CSS
import CustomersList from './App'; // Import CustomersList from App.js

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <CustomersList />
  </React.StrictMode>
);