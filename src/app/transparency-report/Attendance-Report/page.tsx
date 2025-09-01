"use client";
// components/TransparencyReport.tsx
import Navbar from "../../Components/Navbar";


import Link from 'next/link';
import { useState } from 'react';

const TransparencyReport = () => {
  const [selectedEvent, setSelectedEvent] = useState('');

  const handleGenerate = () => {
    // TODO: Add report generation logic
    console.log(`Generating report for: ${selectedEvent}`);
  };

  const handleDownload = () => {
    // TODO: Add download logic
    console.log(`Downloading report for: ${selectedEvent}`);
  };

  return (
    <div className="ml-[260px] min-h-screen p-6 bg-[#e7f0fa] overflow-auto">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-gray-800">Transparency Report</h1>
        <p className="text-lg text-gray-600 mt-1">
          Create reports and activities for internal tracking.
        </p>
      </div>

      {/* Official Receipt Compilation */}
      <div className="w-full bg-white rounded-xl shadow-md">
        {/* Blue Header */}
        <div className="relative bg-[#1167B1] text-white px-6 py-4 rounded-t-xl">
          <Link href="/transparency-report">
            <button className="absolute left-6 top-1/2 -translate-y-1/2 text-xl hover:opacity-80">
              ←
            </button>
          </Link>
          <h2 className="text-center text-3xl font-semibold">Attendance Report</h2>
        </div>

        {/* Main Content */}
        <div className="p-6 flex flex-col lg:flex-row gap-6">
          {/* Template Preview (Left) */}
          <div className="lg:w-2/3 w-full border border-gray-300 rounded-md p-4 flex items-center justify-center bg-gray-50">
            <img
              src="/report-template.png"
              alt="Attendance Report Template"
              className="max-w-full h-auto"
            />
          </div>

          {/* Selector & Buttons (Right) */}
          <div className="lg:w-1/3 w-full flex flex-col gap-4">
            <select
              className="border border-gray-300 rounded-md p-2"
              value={selectedEvent}
              onChange={(e) => setSelectedEvent(e.target.value)}
            >
              <option value="">-- Select Event --</option>
              <option value="event1">Event 1</option>
              <option value="event2">Event 2</option>
            </select>

            <button
              className="bg-[#FCD116] text-white px-4 py-2 rounded-md hover:bg-yellow-400"
              onClick={handleGenerate}
            >
              Generate
            </button>
            <button
              className="bg-[#1167B1] text-white px-4 py-2 rounded-md hover:bg-blue-800"
              onClick={handleDownload}
            >
              Download
            </button>
          </div>
        </div>
      </div>
              <Navbar></Navbar>
    </div>
  );
};

export default TransparencyReport;