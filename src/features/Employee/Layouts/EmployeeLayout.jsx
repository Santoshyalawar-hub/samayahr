import React from "react";
import Sidebar from "../Components/Sidebar.jsx";
import Navbar  from "../Components/Navbar.jsx";

// Tailwind-first layout (original styling) with AppShell navigation props
const EmployeeLayout = ({ children, currentPage, navigateTo, onLogout, pageTitle }) => {
  return (
    <div className="hrms-dashboard-shell min-h-screen bg-[#F5F6FB] text-gray-800">
      <Sidebar
        currentPage={currentPage}
        navigateTo={navigateTo}
        onLogout={onLogout}
      />

      <div className="hrms-dashboard-content flex flex-col">
        <Navbar
          onLogout={onLogout}
          pageTitle={pageTitle}
          currentPage={currentPage}
          navigateTo={navigateTo}
        />

        <main className="hrms-dashboard-main px-4 md:px-6 py-4 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default EmployeeLayout;
