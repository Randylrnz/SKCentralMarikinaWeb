"use client";
import Link from 'next/link';
import Navbar from "../../../Components/Navbar";

const TransparencyReport = () => {
  return (
    <div className="ml-[260px] min-h-screen p-6 bg-[#e7f0fa] overflow-auto">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-gray-800 text-center">Transparency Report</h1>
        <p className="text-lg text-gray-600 mt-1 text-left">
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

        {/* Content Section */}
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Project Brief Section */}
            <div className="w-full p-6">
              <h3 className="text-2xl font-semibold text-gray-800 mb-4 text-center">Project Brief</h3>

              {/* Larger Thumbnail Section */}
              <div className="mb-4 flex justify-center">
                <div className="w-[500px] h-[500px] bg-gray-300 border-4 border-[#1167B1] rounded-xl overflow-hidden">
                  <img
                    src="/path-to-project-brief-thumbnail.png"
                    alt="Project Brief Thumbnail"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Buttons */}
              <div className="flex justify-center gap-4 mt-4">
                <button className="bg-yellow-500 text-white px-6 py-3 rounded-md hover:opacity-80 w-[150px]">
                  View
                </button>
                <button className="bg-[#1167B1] text-white px-6 py-3 rounded-md hover:opacity-80 w-[150px]">
                  Download
                </button>
              </div>
            </div>

            {/* Project Design Section */}
            <div className="w-full p-6">
              <h3 className="text-2xl font-semibold text-gray-800 mb-4 text-center">Project Design</h3>

              {/* Larger Thumbnail Section */}
              <div className="mb-4 flex justify-center">
                <div className="w-[500px] h-[500px] bg-gray-300 border-4 border-[#1167B1] rounded-xl overflow-hidden">
                  <img
                    src="/path-to-project-design-thumbnail.png"
                    alt="Project Design Thumbnail"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Buttons */}
              <div className="flex justify-center gap-4 mt-4">
                <button className="bg-yellow-500 text-white px-6 py-3 rounded-md hover:opacity-80 w-[150px]">
                  View
                </button>
                <button className="bg-[#1167B1] text-white px-6 py-3 rounded-md hover:opacity-80 w-[150px]">
                  Download
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
              <Navbar></Navbar>
    </div>
  );
};

export default TransparencyReport;
