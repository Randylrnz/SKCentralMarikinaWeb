'use client';

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Navbar from "../Navbar";
import { db } from "@/app/Firebase/firebase";
import { collection, getDocs, setDoc, deleteDoc, doc, Timestamp } from "firebase/firestore";
import RequireAuth from "@/app/Components/RequireAuth";

// --- Enhanced Member Type Definition ---
type Member = {
  id: string;
  uid: string;
  skId: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  address: {
    barangay: string;
    cityMunicipality: string;
    region: string;
  };
  birthday: string;
  gender: string;
  position: string;
  frontId: string;
  backId: string;
  selfieUrl: string;
  verified: boolean;
  createdAt: Timestamp | null;
  verificationSubmittedAt: Timestamp | null;
  status: string;
  checkedIn: boolean;
};

type SortConfig = {
  key: string;
  direction: "asc" | "desc";
};

type ActionType = "approve" | "disapprove" | "";

// --- Loading Component ---
const LoadingSpinner = () => (
  <div className="flex justify-center items-center py-8">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1167B1]"></div>
  </div>
);

// --- Enhanced Main Component ---
export default function OfficersApproval() {
  const [members, setMembers] = useState<Member[]>([]);
  const [actions, setActions] = useState<Record<string, ActionType>>({});
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showConfirmAllModal, setShowConfirmAllModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    key: "fullName",
    direction: "asc",
  });

  // --- Enhanced Fetch Function with Error Handling ---
  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const querySnapshot = await getDocs(collection(db, "adminUsers"));
      const usersData: Member[] = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          uid: data.uid || doc.id,
          skId: data.skId || "",
          fullName: data.fullName || "",
          email: data.email || "",
          phoneNumber: data.phoneNumber || "",
          address: {
            barangay: data.address?.barangay || "",
            cityMunicipality: data.address?.cityMunicipality || "",
            region: data.address?.region || "",
          },
          birthday: data.birthday || "",
          gender: data.gender || "",
          position: data.position || "",
          frontId: data.frontIdUrl || "",
          backId: data.backIdUrl || "",
          selfieUrl: data.selfieUrl || "",
          verified: data.verified || false,
          createdAt: data.createdAt || null,
          verificationSubmittedAt: data.verificationSubmittedAt || null,
          status: data.status || (data.verified ? "Verified" : "Pending"),
          checkedIn: data.checkedIn || false,
        };
      });
      setMembers(usersData);
      setActions({});
    } catch (error) {
      console.error("Error fetching users: ", error);
      setError("Failed to fetch SK officials. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // --- Enhanced Sorting Logic ---
  const handleSort = (key: string) => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const getSortedMembers = () => {
    return [...members].sort((a, b) => {
      let aValue: any, bValue: any;
      
      if (sortConfig.key === "cityMunicipality") {
        aValue = a.address.cityMunicipality;
        bValue = b.address.cityMunicipality;
      } else {
        aValue = (a as any)[sortConfig.key];
        bValue = (b as any)[sortConfig.key];
      }
      
      // Handle null/undefined values
      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return sortConfig.direction === "asc" ? 1 : -1;
      if (bValue == null) return sortConfig.direction === "asc" ? -1 : 1;
      
      // String comparison (case-insensitive)
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
  };

  // --- Enhanced Filtering Logic ---
  const getFilteredMembers = () => {
    const sortedMembers = getSortedMembers();
    if (!searchQuery.trim()) return sortedMembers;
    
    const query = searchQuery.toLowerCase().trim();
    return sortedMembers.filter((member) => {
      const fullAddress = `${member.address.barangay} ${member.address.cityMunicipality} ${member.address.region}`.toLowerCase();
      
      return (
        member.fullName.toLowerCase().includes(query) ||
        member.email.toLowerCase().includes(query) ||
        member.skId.toLowerCase().includes(query) ||
        member.position.toLowerCase().includes(query) ||
        member.phoneNumber.includes(query) ||
        fullAddress.includes(query)
      );
    });
  };

  // --- Enhanced Event Handlers ---
  const handleActionChange = (memberId: string, value: ActionType) => {
    setActions((prev) => ({
      ...prev,
      [memberId]: value,
    }));
  };

  const handleSelectAllAction = (action: ActionType) => {
    const filteredMembers = getFilteredMembers();
    const newActions: Record<string, ActionType> = {};
    filteredMembers.forEach(member => {
      newActions[member.id] = action;
    });
    setActions(newActions);
  };

  const handleClearActions = () => {
    setActions({});
  };

  const handleConfirmAll = () => {
    const hasActions = Object.values(actions).some((action): action is "approve" | "disapprove" => 
      action === "approve" || action === "disapprove"
    );
    if (hasActions) {
      setShowConfirmAllModal(true);
    } else {
      setError("Please select an action for at least one official.");
      setTimeout(() => setError(null), 3000);
    }
  };

  // --- Enhanced Action Handler with Better Error Handling ---
  const handleConfirmAllActions = async () => {
    setIsProcessing(true);
    setError(null);
    
    try {
      const promises = members.map(async (member) => {
        const action = actions[member.id];
        if (!action) return;

        const originalDocRef = doc(db, "adminUsers", member.id);

        if (action === "approve") {
          const approvedDocRef = doc(db, "ApprovedUsers", member.id);
          const { id, status, checkedIn, ...approvedData } = member;
          const finalData = {
            ...approvedData,
            verified: true,
            approvedAt: Timestamp.now(),
          };
          await setDoc(approvedDocRef, finalData);
          await deleteDoc(originalDocRef);
        } else if (action === "disapprove") {
          await deleteDoc(originalDocRef);
        }
      });

      await Promise.all(promises);
      await fetchUsers();
      setShowConfirmAllModal(false);
      setShowSuccessModal(true);
    } catch (error) {
      console.error("Error confirming actions: ", error);
      setError("An error occurred while processing actions. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const getSortIcon = (columnKey: string) => {
    if (sortConfig.key !== columnKey) {
      return <span className="ml-1 text-gray-400">↕</span>;
    }
    return sortConfig.direction === "asc" ? 
      <span className="ml-1">↑</span> : 
      <span className="ml-1">↓</span>;
  };

  const filteredMembers = getFilteredMembers();
  const selectedActionsCount = Object.values(actions).filter((action): action is "approve" | "disapprove" => 
    action === "approve" || action === "disapprove"
  ).length;

  return (
    <RequireAuth>
      <div className="min-h-screen p-6 bg-[#e7f0fa] overflow-auto ml-[-25px] mr-[-25px]">
        <div className="bg-white rounded-2xl shadow-md p-6 w-full overflow-x-auto max-w-full mb-1">
          <h1 className="text-lg font-semibold text-black mb-4">
            SK Officials List ({filteredMembers.length} officials)
          </h1>
          
          {/* Error Message */}
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-4">
            <div className="flex flex-col sm:flex-row gap-2 flex-1">
              <input
                type="text"
                placeholder="Search by name, email, SK ID, position, phone, or address..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border border-gray-300 rounded px-3 py-2 text-sm flex-1 min-w-64"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => handleSelectAllAction("approve")}
                  className="bg-green-600 text-white px-3 py-2 rounded text-sm hover:bg-green-700 transition whitespace-nowrap"
                >
                  Select All Approve
                </button>
                <button
                  onClick={() => handleSelectAllAction("disapprove")}
                  className="bg-red-600 text-white px-3 py-2 rounded text-sm hover:bg-red-700 transition whitespace-nowrap"
                >
                  Select All Disapprove
                </button>
                <button
                  onClick={handleClearActions}
                  className="bg-gray-600 text-white px-3 py-2 rounded text-sm hover:bg-gray-700 transition whitespace-nowrap"
                >
                  Clear All
                </button>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {selectedActionsCount > 0 && (
                <span className="text-sm text-gray-600">
                  {selectedActionsCount} action{selectedActionsCount !== 1 ? 's' : ''} selected
                </span>
              )}
              <button
                onClick={handleConfirmAll}
                disabled={selectedActionsCount === 0 || isProcessing}
                className="bg-[#1167B1] text-white px-4 py-2 rounded hover:bg-[#0e5a99] transition disabled:bg-gray-400 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {isProcessing ? "Processing..." : "Confirm Actions"}
              </button>
            </div>
          </div>

          {isLoading ? (
            <LoadingSpinner />
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-[1200px] w-full text-sm text-left">
                <thead style={{ backgroundColor: "#1167B1" }} className="text-white font-semibold">
                  <tr>
                    <th 
                      className="px-4 py-3 cursor-pointer hover:bg-[#0e5a99] transition"
                      onClick={() => handleSort("fullName")}
                    >
                      Name {getSortIcon("fullName")}
                    </th>
                    <th 
                      className="px-4 py-3 cursor-pointer hover:bg-[#0e5a99] transition"
                      onClick={() => handleSort("skId")}
                    >
                      SK ID {getSortIcon("skId")}
                    </th>
                    <th 
                      className="px-4 py-3 cursor-pointer hover:bg-[#0e5a99] transition"
                      onClick={() => handleSort("cityMunicipality")}
                    >
                      Address {getSortIcon("cityMunicipality")}
                    </th>
                    <th 
                      className="px-4 py-3 cursor-pointer hover:bg-[#0e5a99] transition"
                      onClick={() => handleSort("birthday")}
                    >
                      Birthday {getSortIcon("birthday")}
                    </th>
                    <th 
                      className="px-4 py-3 cursor-pointer hover:bg-[#0e5a99] transition"
                      onClick={() => handleSort("position")}
                    >
                      Position {getSortIcon("position")}
                    </th>
                    <th 
                      className="px-4 py-3 cursor-pointer hover:bg-[#0e5a99] transition"
                      onClick={() => handleSort("email")}
                    >
                      Email {getSortIcon("email")}
                    </th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">ID Picture</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMembers.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-8 text-center text-gray-500">
                        {searchQuery ? "No officials found matching your search." : "No officials available."}
                      </td>
                    </tr>
                  ) : (
                    filteredMembers.map((member, index) => (
                      <tr key={member.id} className={index % 2 === 0 ? "bg-white" : "bg-[#e6f3ff]"}> 
                        <td className="px-4 py-3 font-medium text-black">{member.fullName}</td>
                        <td className="px-4 py-3 text-black font-mono">{member.skId}</td>
                        <td className="px-4 py-3 text-black">
                          {`${member.address.barangay}, ${member.address.cityMunicipality}, ${member.address.region}`}
                        </td>
                        <td className="px-4 py-3 text-black">{member.birthday}</td>
                        <td className="px-4 py-3 text-black font-medium">{member.position}</td>
                        <td className="px-4 py-3 text-black">{member.email}</td>
                        <td className="px-4 py-3 text-black">{member.phoneNumber}</td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => setSelectedMember(member)}
                            className="bg-[#1167B1] text-white text-xs px-3 py-1 rounded hover:bg-[#0e5a99] transition"
                          >
                            View ID
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={actions[member.id] || ""}
                            onChange={(e) => handleActionChange(member.id, e.target.value as ActionType)}
                            className={`border px-3 py-2 rounded text-sm w-full sm:w-auto text-black font-semibold transition $(
                              actions[member.id] === "approve"
                                ? "border-green-500 bg-green-50"
                                : actions[member.id] === "disapprove"
                                ? "border-red-500 bg-red-50"
                                : "border-gray-300"
                            )`}
                          >
                            <option value="">Select Action</option>
                            <option value="approve">✓ Approve</option>
                            <option value="disapprove">✗ Disapprove</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <Navbar />
      </div>

      {/* --- Enhanced ID Modal --- */}
      {selectedMember && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#e7f0fa] rounded-2xl w-full max-w-4xl max-h-[90vh] p-6 shadow-lg border-2 border-[#0A2F7A] relative overflow-y-auto">
            <button 
              onClick={() => setSelectedMember(null)} 
              className="absolute top-4 right-4 text-white bg-red-600 rounded-full w-8 h-8 flex items-center justify-center font-bold hover:bg-red-700 transition z-10"
            >
              ✕
            </button>
            
            <h2 className="text-2xl font-bold text-black mb-6 text-center pr-12">
              ID Documents - {selectedMember.fullName}
            </h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="flex flex-col items-center">
                <div className="w-full aspect-video flex items-center justify-center border-2 border-[#0A2F7A] rounded-lg p-2 bg-white">
                  {selectedMember.frontId ? (
                    <Image
                      src={selectedMember.frontId}
                      alt="Front ID"
                      width={400}
                      height={250}
                      className="object-contain max-w-full max-h-full rounded"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        const nextElement = e.currentTarget.parentElement?.querySelector('.error-message');
                        if (nextElement) nextElement.classList.remove('hidden');
                      }}
                    />
                  ) : null}
                  {!selectedMember.frontId && (
                    <p className="text-gray-500">No Front ID Image Available</p>
                  )}
                  <p className="text-gray-500 error-message hidden absolute inset-0 flex items-center justify-center">
                    Failed to load Front ID Image
                  </p>
                </div>
                <span className="mt-3 text-center text-black font-semibold">Front ID</span>
              </div>
              
            
              <div className="flex flex-col items-center">
                <div className="w-full aspect-video flex items-center justify-center border-2 border-[#0A2F7A] rounded-lg p-2 bg-white">
                  {selectedMember.backId ? (
                    <Image
                      src={selectedMember.backId}
                      alt="Back ID"
                      width={400}
                      height={250}
                      className="object-contain max-w-full max-h-full rounded"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        const nextElement = e.currentTarget.parentElement?.querySelector('.error-message');
                        if (nextElement) nextElement.classList.remove('hidden');
                      }}
                    />
                  ) : null}
                  {!selectedMember.backId && (
                    <p className="text-gray-500">No Back ID Image Available</p>
                  )}
                  <p className="text-gray-500 error-message hidden absolute inset-0 flex items-center justify-center">
                    Failed to load Back ID Image
                  </p>
                </div>
                <span className="mt-3 text-center text-black font-semibold">Back ID</span>
              </div>
            </div>

            {/* Additional member info */}
            <div className="mt-6 p-4 bg-white rounded-lg border border-gray-200">
              <h3 className="font-semibold text-black mb-3">Official Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-700">
                <div><span className="font-medium">SK ID:</span> {selectedMember.skId}</div>
                <div><span className="font-medium">Position:</span> <span className="font-semibold">{selectedMember.position}</span></div>
                <div><span className="font-medium">Email:</span> {selectedMember.email}</div>
                <div><span className="font-medium">Phone:</span> {selectedMember.phoneNumber}</div>
                <div><span className="font-medium">Gender:</span> {selectedMember.gender}</div>
                <div><span className="font-medium">Birthday:</span> {selectedMember.birthday}</div>
              </div>
              <div className="mt-2">
                <div><span className="font-medium">Address:</span> {`${selectedMember.address.barangay}, ${selectedMember.address.cityMunicipality}, ${selectedMember.address.region}`}</div>
              </div>
              {selectedMember.verificationSubmittedAt && (
                <div className="mt-2">
                  <div><span className="font-medium">Submitted:</span> {selectedMember.verificationSubmittedAt.toDate().toLocaleDateString()}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
    </RequireAuth>
  );
}
