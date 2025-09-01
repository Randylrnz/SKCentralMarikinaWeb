'use client';
import { useState } from "react";
import Image from "next/image"; // Ensure you import Image if you're using Next.js
import Navbar from "../Components/Navbar";
import RequireAuth from "@/app/Components/RequireAuth"; // Import RequireAuth component

type Member = {
  id: number;
  name: string;
  birthday: string;
  address: string;
  email: string;
  contactNumber: string;
  civilStatus: string;
  youthAgeGroup: string;
  educationalBackground: string;
  youthClassification: string;
  workStatus: string;
  registeredSk: string; // Yes or No
  skAssembly: string;
  votedLastElection: string;
};

export default function MemberApproval() {
  const [members, setMembers] = useState<Member[]>([
    {
      id: 1,
      name: "Hernandez, Gerick Eol Lalu",
      birthday: "January 15, 2002",
      address: "Barangay Concepcion Uno",
      email: "gerick@gmail.com",
      contactNumber: "09123456789",
      civilStatus: "Single",
      youthAgeGroup: "18-25",
      educationalBackground: "College Graduate",
      youthClassification: "Active",
      workStatus: "Employed",
      registeredSk: "Yes",
      skAssembly: "Attended",
      votedLastElection: "Yes",
    },
    {
      id: 2,
      name: "Lorenzo, Randy Carlo",
      birthday: "July 14, 2004",
      address: "Barangay Calumpang",
      email: "rndclrnz@email.com",
      contactNumber: "09223334455",
      civilStatus: "Single",
      youthAgeGroup: "18-25",
      educationalBackground: "High School Graduate",
      youthClassification: "Inactive",
      workStatus: "Unemployed",
      registeredSk: "No",
      skAssembly: "Did Not Attend",
      votedLastElection: "No",
    },
    {
      id: 3,
      name: "Dimacutac, Raymund",
      birthday: "July 14, 2004",
      address: "Barangay Kantutan",
      email: "yombot@email.com",
      contactNumber: "09334455667",
      civilStatus: "Single",
      youthAgeGroup: "18-25",
      educationalBackground: "Senior High School",
      youthClassification: "Active",
      workStatus: "Employed",
      registeredSk: "Yes",
      skAssembly: "Attended",
      votedLastElection: "Yes",
    },
  ]);

  const [searchQuery, setSearchQuery] = useState("");
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' }>({
    key: 'name',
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
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDownload = () => {
    // Logic for download, could be generating a CSV or PDF
    alert('Download initiated!');
  };

  return (
    <RequireAuth> {/* Wrap the entire component with RequireAuth */}
      <div className="ml-[260px] min-h-screen p-6 bg-[#e7f0fa] overflow-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-semibold text-gray-800">Youth Profiling</h1>
          <p className="text-lg text-gray-600 mt-1">
            The hub for demographic information of the Katipunan ng Kabataan
          </p>
        </div>

        {/* White Card Container with Search & Download Button */}
        <div className="bg-white rounded-2xl shadow-md p-6 w-full overflow-x-auto max-w-full mb-1">
          {/* Search and Download Button Row */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border border-gray-300 rounded px-3 py-2 text-sm w-full sm:w-64 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#1167B1]"
            />
            <div className="flex gap-4">
              <button
                onClick={handleDownload}
                className="bg-[#1167B1] text-white px-4 py-2 rounded hover:bg-[#0e5a99] transition"
              >
                Download
              </button>
            </div>
          </div>

          {/* Table */}
          <table className="min-w-[800px] w-full text-sm text-left">
            <thead style={{ backgroundColor: "#1167B1" }} className="text-white font-semibold">
              <tr>
                <th className="px-4 py-3 cursor-pointer w-[250px]" onClick={() => handleSort('name')}>
                  Name
                  <Image
                    src={sortConfig.key === 'name' && sortConfig.direction === 'asc' ? "/ArrowSortUp.svg" : "/ArrowSortDown.svg"}
                    alt="Sort Icon"
                    width={18}
                    height={18}
                    className="inline ml-1"
                  />
                </th>
                <th className="px-4 py-3 cursor-pointer w-[150px]" onClick={() => handleSort('birthday')}>
                  Birthday
                  <Image
                    src={sortConfig.key === 'birthday' && sortConfig.direction === 'asc' ? "/ArrowSortUp.svg" : "/ArrowSortDown.svg"}
                    alt="Sort Icon"
                    width={18}
                    height={18}
                    className="inline ml-1"
                  />
                </th>
                <th className="px-4 py-3 cursor-pointer w-[200px]" onClick={() => handleSort('address')}>
                  Address
                  <Image
                    src={sortConfig.key === 'address' && sortConfig.direction === 'asc' ? "/ArrowSortUp.svg" : "/ArrowSortDown.svg"}
                    alt="Sort Icon"
                    width={18}
                    height={18}
                    className="inline ml-1"
                  />
                </th>
                <th className="px-4 py-3 cursor-pointer w-[200px]" onClick={() => handleSort('email')}>
                  Email
                  <Image
                    src={sortConfig.key === 'email' && sortConfig.direction === 'asc' ? "/ArrowSortUp.svg" : "/ArrowSortDown.svg"}
                    alt="Sort Icon"
                    width={18}
                    height={18}
                    className="inline ml-1"
                  />
                </th>
                <th className="px-4 py-3 cursor-pointer w-[150px]" onClick={() => handleSort('contactNumber')}>
                  Contact Number
                  <Image
                    src={sortConfig.key === 'contactNumber' && sortConfig.direction === 'asc' ? "/ArrowSortUp.svg" : "/ArrowSortDown.svg"}
                    alt="Sort Icon"
                    width={18}
                    height={18}
                    className="inline ml-1"
                  />
                </th>
                <th className="px-4 py-3 cursor-pointer w-[150px]" onClick={() => handleSort('civilStatus')}>
                  Civil Status
                  <Image
                    src={sortConfig.key === 'civilStatus' && sortConfig.direction === 'asc' ? "/ArrowSortUp.svg" : "/ArrowSortDown.svg"}
                    alt="Sort Icon"
                    width={18}
                    height={18}
                    className="inline ml-1"
                  />
                </th>
                <th className="px-4 py-3 cursor-pointer w-[150px]" onClick={() => handleSort('youthAgeGroup')}>
                  Youth Age Group
                  <Image
                    src={sortConfig.key === 'youthAgeGroup' && sortConfig.direction === 'asc' ? "/ArrowSortUp.svg" : "/ArrowSortDown.svg"}
                    alt="Sort Icon"
                    width={18}
                    height={18}
                    className="inline ml-1"
                  />
                </th>
                <th className="px-4 py-3 cursor-pointer w-[200px]" onClick={() => handleSort('educationalBackground')}>
                  Educational Background
                  <Image
                    src={sortConfig.key === 'educationalBackground' && sortConfig.direction === 'asc' ? "/ArrowSortUp.svg" : "/ArrowSortDown.svg"}
                    alt="Sort Icon"
                    width={18}
                    height={18}
                    className="inline ml-1"
                  />
                </th>
                <th className="px-4 py-3 cursor-pointer w-[150px]" onClick={() => handleSort('workStatus')}>
                  Work Status
                  <Image
                    src={sortConfig.key === 'workStatus' && sortConfig.direction === 'asc' ? "/ArrowSortUp.svg" : "/ArrowSortDown.svg"}
                    alt="Sort Icon"
                    width={18}
                    height={18}
                    className="inline ml-1"
                  />
                </th>
                <th className="px-4 py-3 cursor-pointer w-[150px]" onClick={() => handleSort('registeredSk')}>
                  Registered SK
                  <Image
                    src={sortConfig.key === 'registeredSk' && sortConfig.direction === 'asc' ? "/ArrowSortUp.svg" : "/ArrowSortDown.svg"}
                    alt="Sort Icon"
                    width={18}
                    height={18}
                    className="inline ml-1"
                  />
                </th>
                <th className="px-4 py-3 cursor-pointer w-[150px]" onClick={() => handleSort('skAssembly')}>
                  SK Assembly
                  <Image
                    src={sortConfig.key === 'skAssembly' && sortConfig.direction === 'asc' ? "/ArrowSortUp.svg" : "/ArrowSortDown.svg"}
                    alt="Sort Icon"
                    width={18}
                    height={18}
                    className="inline ml-1"
                  />
                </th>
                <th className="px-4 py-3 cursor-pointer w-[150px]" onClick={() => handleSort('votedLastElection')}>
                  Voted Last Election
                  <Image
                    src={sortConfig.key === 'votedLastElection' && sortConfig.direction === 'asc' ? "/ArrowSortUp.svg" : "/ArrowSortDown.svg"}
                    alt="Sort Icon"
                    width={18}
                    height={18}
                    className="inline ml-1"
                  />
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredMembers.map((member, index) => (
                <tr key={index} className={index % 2 === 0 ? "bg-white" : "bg-[#e6f3ff]"}> 
                  <td className="px-4 py-3">{member.name}</td>
                  <td className="px-4 py-3">{member.birthday}</td>
                  <td className="px-4 py-3">{member.address}</td>
                  <td className="px-4 py-3 text-[#1167B1]">{member.email}</td>
                  <td className="px-4 py-3">{member.contactNumber}</td>
                  <td className="px-4 py-3">{member.civilStatus}</td>
                  <td className="px-4 py-3">{member.youthAgeGroup}</td>
                  <td className="px-4 py-3">{member.educationalBackground}</td>
                  <td className="px-4 py-3">{member.workStatus}</td>
                  <td className="px-4 py-3">{member.registeredSk}</td>
                  <td className="px-4 py-3">{member.skAssembly}</td>
                  <td className="px-4 py-3">{member.votedLastElection}</td>
                </tr>
              ))}
            </tbody>
          </table>
          
        </div>
        <Navbar></Navbar>
      </div>
    </RequireAuth>
  );
}
