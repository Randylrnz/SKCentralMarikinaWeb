'use client';
import { useState } from "react";
import Image from "next/image"; // Ensure you import Image if you're using Next.js
import Navbar from "../../Components/Navbar";

type Member = {
  id: number; // Add unique identifier for each member
  host: string;
  Title: string;
  shortDesc: string;
  date: string;
  time: string;
  backId: string;
  status: string; // Status property to track approval/disapproval
  checkedIn: boolean; // Track check-in status
};

export default function MemberApproval() {
  const [members, setMembers] = useState<Member[]>([
    {
      id: 1,
      host: "Hernandez, Gerick Eol Lalu",
      Title: "January 15, 2002",
      shortDesc: "Barangay Concepcion Uno",
      date: "gerick@gmail.com",
      time: "/ids/gerick-front.jpg",
      backId: "/ids/gerick-back.jpg",
      status: "Pending", // Example status
      checkedIn: false, // Default check-in status
    },
    {
      id: 2,
      host: "Lorenzo, Randy Carlo",
      Title: "July 14, 2004",
      shortDesc: "Barangay Calumpang",
      date: "rndclrnz@email.com",
      time: "/ids/randy-front.jpg",
      backId: "/ids/randy-back.jpg",
      status: "Pending",
      checkedIn: false,
    },
    {
      id: 3,
      host: "Dimacutac, Raymund",
      Title: "July 14, 2004",
      shortDesc: "Barangay Concepcion Uno",
      date: "yombot@email.com",
      time: "/ids/yom-front.jpg",
      backId: "/ids/yom-back.jpg",
      status: "Pending",
      checkedIn: false,
    },
  ]);

  const [actions, setActions] = useState<string[]>(Array(members.length).fill(""));
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showConfirmAllModal, setShowConfirmAllModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [selectedActionIndex, setSelectedActionIndex] = useState<number | null>(null);
  const [selectedAction, setSelectedAction] = useState<string>(""); // Track selected action
  const [userPosition, setUserPosition] = useState<string>(""); // Assume the default value is empty or not set

  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' }>( {
    key: 'host',
    direction: 'asc'
  });

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedMembers = [...members].sort((a, b) => {
    const aValue = a[sortConfig.key as keyof Member];
    const bValue = b[sortConfig.key as keyof Member];

    if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  const filteredMembers = sortedMembers.filter(
    (member) =>
      member.host.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.Title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleActionChange = (index: number, value: string) => {
    const updatedActions = [...actions];
    updatedActions[index] = value;
    setActions(updatedActions); // Update actions state
  };

  const handleConfirmAll = () => {
    setShowConfirmAllModal(true); // Show confirm all actions modal
  };

  const handleConfirmAllActions = () => {
    const summary: { host: string; action: string }[] = [];

    // Reset all dropdowns to "action" (empty string) before confirming
    const resetActions = actions.map(() => ""); // Reset all actions to an empty string

    // Create a list of members who have no actions ("action" - empty string)
    const remainingMembers = members.filter((member, i) => actions[i] === "");

    // Process only the "approve" and "disapprove" actions
    members.forEach((member, i) => {
      const action = actions[i];
      // Only include actions for members who are not deleted (those with "approve" or "disapprove")
      if (action === "approve" || action === "disapprove") {
        summary.push({ host: member.host, action });
      }
    });

    // Reset actions to "action" for all members
    setActions(resetActions);

    // Update the members list to exclude those with "approve" or "disapprove"
    setMembers(remainingMembers);

    setShowConfirmAllModal(false);
    setShowSuccessModal(true); // Show success modal
  };

  return (
    <div className="ml-[260px] min-h-screen p-6 bg-[#e7f0fa] overflow-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-gray-800">Podcast</h1>
        <p className="text-lg text-gray-600 mt-1">
          The hub that connects kabataan with career opportunities and employers.
        </p>
      </div>

      {/* White Card Container with Search & Confirm Action */}
      <div className="bg-white rounded-2xl shadow-md p-6 w-full overflow-x-auto max-w-full mb-1">
        <h1 className="text-lg font-semibold text-gray-800 mb-4">Proposed Podcast List</h1>

        {/* Search and Confirm Button Row */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
          <input
            type="text"
            placeholder="Search by host or title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border border-gray-300 rounded px-3 py-2 text-sm w-full sm:w-64 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1167B1]"
          />
          <button
            onClick={handleConfirmAll}
            className="bg-[#1167B1] text-white px-4 py-2 rounded hover:bg-[#0e5a99] transition"
          >
            Confirm Action
          </button>
        </div>

        {/* Table */}
        <table className="min-w-[800px] w-full text-sm text-left">
          <thead style={{ backgroundColor: "#1167B1" }} className="text-white font-semibold">
            <tr>
              <th className="px-4 py-3 cursor-pointer w-[250px]" onClick={() => handleSort('host')}>
                Host Name
                <Image
                  src={sortConfig.key === 'host' && sortConfig.direction === 'asc' ? "/ArrowSortUp.svg" : "/ArrowSortDown.svg"}
                  alt="Sort Icon"
                  width={24} // Increased size
                  height={24} // Increased size
                  className="inline ml-2"
                />
              </th>
              <th className="px-4 py-3 cursor-pointer w-[150px]" onClick={() => handleSort('Title')}>
                Title
                <Image
                  src={sortConfig.key === 'Title' && sortConfig.direction === 'asc' ? "/ArrowSortUp.svg" : "/ArrowSortDown.svg"}
                  alt="Sort Icon"
                  width={24} // Increased size
                  height={24} // Increased size
                  className="inline ml-2"
                />
              </th>
              <th className="px-4 py-3 cursor-pointer w-[300px]" onClick={() => handleSort('shortDesc')}>
                Short Description
                <Image
                  src={sortConfig.key === 'shortDesc' && sortConfig.direction === 'asc' ? "/ArrowSortUp.svg" : "/ArrowSortDown.svg"}
                  alt="Sort Icon"
                  width={24} // Increased size
                  height={24} // Increased size
                  className="inline ml-2"
                />
              </th>
              <th className="px-4 py-3 cursor-pointer w-[200px]" onClick={() => handleSort('date')}>
                Date
                <Image
                  src={sortConfig.key === 'date' && sortConfig.direction === 'asc' ? "/ArrowSortUp.svg" : "/ArrowSortDown.svg"}
                  alt="Sort Icon"
                  width={24} // Increased size
                  height={24} // Increased size
                  className="inline ml-2"
                />
              </th>
              <th className="px-4 py-3 cursor-pointer w-[150px]" onClick={() => handleSort('time')}>
                Time
                <Image
                  src={sortConfig.key === 'time' && sortConfig.direction === 'asc' ? "/ArrowSortUp.svg" : "/ArrowSortDown.svg"}
                  alt="Sort Icon"
                  width={24} // Increased size
                  height={24} // Increased size
                  className="inline ml-2"
                />
              </th>
              <th className="px-4 py-3" onClick={() => handleSort('action')}>
                Action
                <Image
                  src={sortConfig.key === 'action' && sortConfig.direction === 'asc' ? "/ArrowSortUp.svg" : "/ArrowSortDown.svg"}
                  alt="Sort Icon"
                  width={24} // Increased size
                  height={24} // Increased size
                  className="inline ml-2"
                />
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredMembers.map((member, index) => (
              <tr key={index} className={index % 2 === 0 ? "bg-white" : "bg-[#e6f3ff]"}>
                <td className="px-4 py-3">{member.host}</td>
                <td className="px-4 py-3">{member.Title}</td>
                <td className="px-4 py-3">{member.shortDesc}</td>
                <td className="px-4 py-3 text-[#1167B1]">{member.date}</td>
                <td className="px-4 py-3">
                  <span className="text-[#1167B1]">{member.time}</span> {/* Display time as text */}
                </td>
                <td className="px-4 py-3">
                  {/* Action Select */}
                  <select
                    value={actions[index]} // Show the current action
                    onChange={(e) => handleActionChange(index, e.target.value)} // Update action on change
                    className={`border px-3 py-2 rounded text-sm w-full sm:w-auto ${
                      actions[index] === "approve"
                        ? "border-green-500 text-green-600 font-semibold"
                        : actions[index] === "disapprove"
                        ? "border-red-500 text-red-600 font-semibold"
                        : "border-gray-300 text-gray-700"
                    }`}
                  >
                    <option value="">Action</option>
                    <option value="approve">Approve</option>
                    <option value="disapprove">Disapprove</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Confirm All Actions Modal */}
      {showConfirmAllModal && (
        <div className="fixed inset-0 bg-opacity-30 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-[#e7f0fa] rounded-2xl w-[450px] p-6 shadow-lg border-2 border-[#0A2F7A] relative">
            <button
              onClick={() => setShowConfirmAllModal(false)}
              className="absolute top-4 right-4 text-white bg-red-600 rounded-full w-6 h-6 flex items-center justify-center"
            >
              <span className="text-xl">X</span>
            </button>

            <h2 className="text-3xl font-bold text-[#0A2F7A] mb-4 text-center mt-4">
              Are you sure you want to confirm all actions?
            </h2>
            <p className="text-sm text-gray-600 text-center mb-4">
              This action cannot be undone.
            </p>

            <div className="flex justify-between">
              <button
                onClick={() => setShowConfirmAllModal(false)}
                className="w-[48%] bg-[#FCD116] text-black text-xl font-semibold py-3 rounded-md hover:bg-yellow-400"
              >
                Cancel
              </button>

              <button
                onClick={handleConfirmAllActions}
                className="w-[48%] bg-[#1167B1] text-white text-xl font-semibold py-3 rounded-md hover:bg-[#0e5290]"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-opacity-30 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-[#e7f0fa] rounded-2xl w-[450px] p-6 shadow-lg border-2 border-[#0A2F7A] relative">
            <button
              onClick={() => setShowSuccessModal(false)}
              className="absolute top-4 right-4 text-white bg-red-600 rounded-full w-6 h-6 flex items-center justify-center"
            >
              <span className="text-xl">X</span>
            </button>

            <h2 className="text-3xl font-bold text-[#0A2F7A] mb-4 text-center mt-4">
              Actions confirmed and saved!
            </h2>
            <p className="text-sm text-gray-600 text-center text -xl mb-4">
              Podcast is now scheduled.
            </p>
          </div>
        </div>
      )}
              <Navbar></Navbar>
    </div>
  );
}
