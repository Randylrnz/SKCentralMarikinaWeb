"use client";
import Image from "next/image";
import Link from "next/link"; // Import Link for navigation
import Navbar from "../../../Components/Navbar";


export default function OfficialReceiptCompilation() {
  return (
    <div className="ml-[260px] min-h-screen p-6 bg-[#e7f0fa] overflow-auto">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-gray-800">Transparency Report</h1>
        <p className="text-lg text-gray-600 mt-1">
          Create reports and activities for internal tracking.
        </p>
      </div>

      {/* Blue Section Header */}
      <div className="w-full bg-white rounded-xl shadow-md">
        <div className="relative bg-[#1167B1] text-white px-6 py-4 rounded-t-xl">
          <Link href="/transparency-report/Official-Receipt-Compilation">
            <button className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl hover:opacity-80">
              ←
            </button>
          </Link>
          <h2 className="text-center text-3xl font-bold">Official Receipt Compilation</h2>
        </div>

        {/* File Thumbnail Preview */}
        <div className="bg-white rounded-b-xl p-8 flex flex-col items-center">
          <div className="w-full w-xl h-[450px] border rounded-xl overflow-hidden flex items-center justify-center">
            <Image
              src="/image-92.png" // Put the image inside /public
              alt="Official Receipt"
              width={200} // Reduced width
              height={450}
              className="object-contain h-full w-auto"
            />
          </div>

          {/* Buttons */}
          <div className="mt-6 flex gap-4">
            <button className="bg-[#FFD700] hover:bg-[#f2c200] text-black font-semibold py-2 px-6 rounded-lg shadow">
              View
            </button>
            <button className="bg-[#1167B1] hover:bg-[#0e5ca0] text-white font-semibold py-2 px-6 rounded-lg shadow">
              Download
            </button>
          </div>
        </div>
      </div>
              <Navbar></Navbar>
    </div>
  );
}
