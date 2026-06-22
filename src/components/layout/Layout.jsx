import React from 'react';
import { useSelector } from 'react-redux';
import Sidebar from './Sidebar';
import Header from './Header';

const Layout = ({ children }) => {
  const { theme } = useSelector((state) => state.ui);

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      theme === 'dark'
        ? 'bg-gradient-to-br from-[#0B0E11] to-[#111418]'
        : 'bg-white'
    }`}>
      <Sidebar />
      <Header />
      <main
        className="pt-16 transition-all duration-300 ease-in-out max-w-full"
        style={{
          marginLeft: '80px',
        }}
      >
        <div className={`p-6 ${theme === 'light' ? 'bg-[#F8FAFC] min-h-screen' : ''}`}>
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;