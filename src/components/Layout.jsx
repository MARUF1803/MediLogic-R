import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

export default function Layout() {
  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden font-sans">
      <Sidebar />
      <main className="flex-1 ml-64 overflow-y-auto">
        <header className="bg-white border-b border-slate-200 p-4 sticky top-0 z-10 shadow-sm flex items-center justify-between">
          <div className="text-slate-500 font-medium">Dashboard Overview</div>
          <div className="flex items-center space-x-4">
             {/* Replace with your generic profile/notification icons if needed */}
             <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm">
                A
             </div>
          </div>
        </header>
        <div className="p-4">
           {/* Render the matched child route component */}
           <Outlet />
        </div>
      </main>
    </div>
  );
}
