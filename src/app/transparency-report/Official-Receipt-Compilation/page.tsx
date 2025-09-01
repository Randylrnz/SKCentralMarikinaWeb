"use client";
import React, { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link"; // Import Link for navigation
import Navbar from "../../Components/Navbar";

interface Entry {
  id: number;
  file: File | null;
  description: string;
}

const TransparencyReport = () => {
  const [entries, setEntries] = useState<Entry[]>([
    { id: 1, file: null, description: "" },
  ]);
  const fileInputRefs = useRef<Record<number, HTMLInputElement | null>>({});
  const [isClient, setIsClient] = useState(false); // To ensure we're on the client side
  const router = useRouter();

  useEffect(() => {
    setIsClient(true); // Set to true once the component is mounted on the client
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, id: number) => {
    const file = e.target.files?.[0] || null;
    setEntries((prev) =>
      prev.map((entry) => (entry.id === id ? { ...entry, file } : entry))
    );
  };

  const handleDescriptionChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    id: number
  ) => {
    const description = e.target.value;
    setEntries((prev) =>
      prev.map((entry) => (entry.id === id ? { ...entry, description } : entry))
    );
  };

  const addEntry = () => {
    setEntries((prev) => [
      ...prev,
      { id: prev.length + 1, file: null, description: "" },
    ]);
  };

  const deleteEntry = (id: number) => {
    const confirmed = window.confirm("Are you sure you want to delete this entry?");
    if (confirmed) {
      setEntries((prev) => prev.filter((entry) => entry.id !== id));
      delete fileInputRefs.current[id];
    }
  };

  const addAllEntries = () => {
    // Validate that all entries have descriptions and files
    const isValid = entries.every(
      (entry) => entry.description.trim() !== "" && entry.file !== null
    );

    if (isValid) {
      const confirmed = window.confirm("Are you sure you want to add all entries?");
      if (confirmed) {
        // Show the alert message before redirecting
        alert("File is being generated. Please wait while the system directs you to the page.");

        // Proceed to the generated OR page
        router.push("/transparency-report/Official-Receipt-Compilation/GeneratedOR");
      }
    } else {
      alert("Please fill in all the fields (description and file) before proceeding.");
    }
  };

  // Ensure that the router functionality is only used on the client side
  if (!isClient) {
    return null; // Or return a loading spinner
  }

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
          <h2 className="text-center text-3xl font-semibold">Official Receipt Compilation</h2>
        </div>

        {/* Entries */}
        <div className="p-6 space-y-6">
          {entries.map((entry) => (
            <div key={entry.id} className="flex flex-col md:flex-row items-center gap-4">
              {/* Description Input */}
              <input
                type="text"
                value={entry.description}
                onChange={(e) => handleDescriptionChange(e, entry.id)}
                placeholder="Purpose / Description of Payment"
                className="p-2 border border-gray-300 rounded-md w-full md:w-1/2 text-sm font-medium"
              />

              {/* File Input */}
              <div className="w-full md:w-1/2 border border-gray-300 rounded-md h-10 flex items-center overflow-hidden">
                <button
                  type="button"
                  onClick={() => fileInputRefs.current[entry.id]?.click()}
                  className="bg-gray-200 px-5 h-full text-sm font-medium text-gray-700 hover:bg-gray-300 flex-shrink-0"
                >
                  Choose File
                </button>
                <span className="text-sm text-gray-600 px-3 truncate w-full text-left">
                  {entry.file ? entry.file.name : "No file chosen"}
                </span>
                <input
                  type="file"
                  ref={(el) => {
                    fileInputRefs.current[entry.id] = el;
                  }}
                  className="hidden"
                  onChange={(e) => handleFileChange(e, entry.id)}
                />
              </div>

              {/* Delete Button */}
              <button
                onClick={() => deleteEntry(entry.id)}
                className="bg-red-500 text-white px-4 py-2 rounded-md h-fit"
              >
                Delete
              </button>
            </div>
          ))}

          {/* Divider Line */}
          <hr className="border-t border-gray-300 my-4" />

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4 justify-center">
            <button
              onClick={addEntry}
              className="bg-yellow-500 text-white px-4 py-2 rounded-md"
            >
              New Item
            </button>
            <button
              onClick={addAllEntries}
              className="bg-blue-500 text-white px-4 py-2 rounded-md"
            >
              Add All Entries
            </button>
          </div>
        </div>
      </div>
              <Navbar></Navbar>
    </div>
  );
};

export default TransparencyReport;
