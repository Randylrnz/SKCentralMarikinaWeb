"use client";
import React, { useState } from "react";
import Link from "next/link"; // Ensure Link is used for navigation
import Navbar from "../../Components/Navbar";

const HostPodcastForm = () => {
  const [showConfirmation, setShowConfirmation] = useState<boolean>(false); // To show confirmation
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false); // To prevent multiple submissions
  const [participants, setParticipants] = useState([
    { name: "Randy Lorenzo", role: "Host", hasRequestedCoHost: false },
    { name: "Aldouz Alejand", role: "Co-Host", hasRequestedCoHost: false },
    { name: "Audience 1", role: "Audience", hasRequestedCoHost: false }, // Audience who wants to become a co-host
  ]); // Updated to use state for participants

  // Handle Submit
  const handleSubmit = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setShowConfirmation(true); // Show the confirmation prompt
  };

  // Handle confirmation
  const handleConfirmation = (confirmed: boolean) => {
    if (confirmed) {
      setIsSubmitting(true); // Disable further submissions
      // Handle form submission logic here (e.g., call backend function)
      console.log("Form submitted"); // Placeholder for actual submission
    }
    setShowConfirmation(false); // Hide confirmation prompt
  };

  // Handle asking to become a co-host
  const handleRequestCoHost = (guest: { name: string }) => {
    setParticipants((prevParticipants) =>
      prevParticipants.map((participant) =>
        participant.name === guest.name
          ? { ...participant, hasRequestedCoHost: true }
          : participant
      )
    );
  };

  // Handle confirmation modal actions
  const handleCancelConfirmation = () => {
    setShowConfirmation(false); // Close modal without submitting
  };

  const handleConfirmUpload = () => {
    setShowConfirmation(false); // Close modal and proceed with submission
    console.log("Podcast Left");
  };

  return (
    <div className="ml-[260px] min-h-screen p-6 bg-[#e7f0fa] overflow-auto">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-gray-800">Live Podcast</h1>
        <p className="text-lg text-gray-600 mt-1">The hub connects participants, fostering collaboration and real-time interaction.</p>
      </div>

      {/* Podcast Form */}
      <div className="w-full bg-white rounded-xl shadow-md mb-6">
        {/* Blue Header */}
        <div className="relative bg-[#1167B1] text-white px-6 py-4 rounded-t-xl">
          <Link href="/podcast">
            <button className="absolute left-6 top-1/2 -translate-y-1/2 text-xl hover:opacity-80">
              ←
            </button>
          </Link>
          <h2 className="text-center text-3xl font-semibold">Propose a Live Podcast: *Proposed Title*</h2>
        </div>

        {/* Podcast Participants */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 p-6">
          {participants.map((participant, index) => (
            <div key={index} className={`text-center ${index === participants.length - 1 ? "mb-6" : ""}`}>
              <div className="relative">
                <div className="w-16 h-16 mx-auto rounded-full bg-gray-200">
                </div>
                <p className="mt-2 text-lg font-medium">{participant.name}</p>
                <p className="text-sm text-gray-500">{participant.role}</p>

                {/* Display "Wants to become a co-host" above the head after the button is clicked */}
                {participant.role === "Audience" && participant.hasRequestedCoHost && (
                  <div className="absolute top-[-10px] left-0 right-0 bg-opacity-50 bg-black text-white text-xs flex justify-center items-center rounded-full px-2 py-1">
                    Wants to become a Co-Host
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Line Divider */}
        <div className="border-t-2 border-gray-300 mt-[-10px] mb-[-10px]"></div>

        {/* Bottom Action Buttons */}
        <div className="flex justify-between items-center p-6">
          <div className="flex items-center space-x-4 justify-start w-full">
            {/* Ask to Become Co-Host Button */}
            {participants.some((p) => p.role === "Audience" && !p.hasRequestedCoHost) && (
              <button
                onClick={() => handleRequestCoHost({ name: 'Audience 1' })} // Replace with dynamic name
                className="bg-[#1167B1] text-white py-2 px-6 rounded-lg hover:bg-[#0E5290] mt-2 lg:mt-0"
              >
                Ask to Become Co-Host
              </button>
            )}

            {/* If already requested, show "Request Sent" in gray */}
            {participants.some((p) => p.role === "Audience" && p.hasRequestedCoHost) && (
              <button
                disabled
                className="bg-gray-400 text-white py-2 px-6 rounded-lg mt-2 lg:mt-0"
              >
                Request Sent
              </button>
            )}

            {/* End/Leave Podcast Button */}
            {participants.some((p) => p.role === "Co-Host" || p.role === "Listener") && (
              <button
                onClick={handleSubmit}
                className="bg-[#CE1226] text-white py-2 px-6 rounded-lg hover:bg-[#AD0E1F] mt-2 lg:mt-0 ml-auto"
              >
                Leave Podcast
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-opacity-30 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-[#e7f0fa] rounded-2xl w-[450px] p-6 shadow-lg border-2 border-[#0A2F7A] relative">
            <h2 className="text-3xl font-bold text-[#0A2F7A] mb-4 text-center mt-4">
              Are you sure you want to leave this podcast?
            </h2>
            <p className="text-sm text-gray-600 text-center mb-4">
              This action cannot be undone.
            </p>

            <div className="flex justify-between">
              <button
                onClick={handleCancelConfirmation} // Close modal and cancel the action
                className="w-[48%] bg-[#FCD116] text-black text-xl font-bold py-3 rounded-md hover:bg-yellow-400"
              >
                Cancel
              </button>
<a href="/podcast" className="inline-block w-[48%] ml-2"> {/* Add margin-left */}
  <button
    onClick={handleConfirmUpload} // Proceed with the upload
    className="w-full bg-[#1167B1] text-white text-xl font-bold py-3 rounded-md hover:bg-[#0e5290]"
  >
    Confirm
  </button>
</a>
     </div>
          </div>
        </div>
      )}
              <Navbar></Navbar>
    </div>
  );
};

export default HostPodcastForm;
