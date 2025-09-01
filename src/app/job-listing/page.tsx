/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import Image from "next/image";
import { db, storage } from "@/app/Firebase/firebase";
import {
  collection,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  getDoc,
  setDoc,
  where,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import Navbar from "../Components/Navbar";
import RequireAuth from "@/app/Components/RequireAuth";

interface JobListingType {
  id: string;
  position: string;
  company: string;
  companyEmail: string;
  salary: string;
  location: string;
  requirements: string;
  description: string;
  deadline: string;
  img: string;
  jobId: string;
  createdAt?: unknown;
  status?: 'active' | 'archived' | 'expired';
}

type ActionType = "save" | "delete" | "archive" | "publish" | null;

// Loading states
interface LoadingStates {
  fetching: boolean;
  publishing: boolean;
  saving: boolean;
  deleting: boolean;
  archiving: boolean;
}

// Form validation
interface FormErrors {
  position?: string;
  company?: string;
  companyEmail?: string;
  salary?: string;
  location?: string;
  requirements?: string;
  description?: string;
  deadline?: string;
}

export default function JobListing() {
  // State management
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [jobListings, setJobListings] = useState<JobListingType[]>([]);
  const [filteredJobListings, setFilteredJobListings] = useState<JobListingType[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'expired'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'deadline'>('newest');
  
  const [form, setForm] = useState({
    position: "",
    company: "",
    companyEmail: "",
    salary: "",
    location: "",
    requirements: "",
    description: "",
    deadline: "",
    img: "",
  });

  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [fileName, setFileName] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [actionType, setActionType] = useState<ActionType>(null);
  const [modalJobId, setModalJobId] = useState<string | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(8);
  const [confirmMessage, setConfirmMessage] = useState("");
  
  // Loading states
  const [loadingStates, setLoadingStates] = useState<LoadingStates>({
    fetching: false,
    publishing: false,
    saving: false,
    deleting: false,
    archiving: false,
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Utility functions
  const updateLoadingState = useCallback((key: keyof LoadingStates, value: boolean) => {
    setLoadingStates(prev => ({ ...prev, [key]: value }));
  }, []);

  const showNotification = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setConfirmMessage(message);
    setShowSuccessModal(true);
  }, []);

  // Form validation
  const validateForm = useCallback((): FormErrors => {
    const errors: FormErrors = {};
    
    if (!form.position.trim()) errors.position = "Position is required";
    if (!form.company.trim()) errors.company = "Company name is required";
    if (!form.companyEmail.trim()) {
      errors.companyEmail = "Company email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.companyEmail)) {
      errors.companyEmail = "Invalid email format";
    }
    if (!form.salary.trim()) errors.salary = "Salary is required";
    if (!form.location.trim()) errors.location = "Location is required";
    if (!form.requirements.trim()) errors.requirements = "Requirements are required";
    if (!form.description.trim()) errors.description = "Description is required";
    if (!form.deadline) {
      errors.deadline = "Deadline is required";
    } else if (new Date(form.deadline) < new Date()) {
      errors.deadline = "Deadline cannot be in the past";
    }

    return errors;
  }, [form]);

  // Reset form function
  const resetForm = useCallback(() => {
    setForm({
      position: "",
      company: "",
      companyEmail: "",
      salary: "",
      location: "",
      requirements: "",
      description: "",
      deadline: "",
      img: "",
    });
    setSelectedFile(null);
    setPreviewUrl(null);
    setFileName(null);
    setFormErrors({});
  }, []);

  // Check if job is expired
  const isExpired = useCallback((deadline: string): boolean => {
    return new Date(deadline) < new Date();
  }, []);

  // Fetch Job Listings with error handling
  const fetchJobListings = useCallback(async () => {
    updateLoadingState('fetching', true);
    try {
      const q = query(
        collection(db, "jobListings"),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);
      const fetchedJobListings = querySnapshot.docs.map((doc) => {
        const data = doc.data() as Omit<JobListingType, "id">;
        return {
          id: doc.id,
          ...data,
          status: isExpired(data.deadline) ? 'expired' as const : 'active' as const,
        };
      });
      setJobListings(fetchedJobListings);
    } catch (error) {
      console.error("Error fetching job listings: ", error);
      showNotification("Failed to fetch job listings. Please try again.", 'error');
    } finally {
      updateLoadingState('fetching', false);
    }
  }, [isExpired, showNotification, updateLoadingState]);

  // Filter and sort job listings
  const processedJobListings = useMemo(() => {
    let filtered = jobListings;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(job =>
        job.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(job => job.status === filterStatus);
    }

    // Apply sorting
    switch (sortBy) {
      case 'oldest':
        filtered = [...filtered].reverse();
        break;
      case 'deadline':
        filtered = [...filtered].sort((a, b) => 
          new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
        );
        break;
      default: // newest
        break;
    }

    return filtered;
  }, [jobListings, searchTerm, filterStatus, sortBy]);

  // Pagination
  const paginatedJobListings = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return processedJobListings.slice(startIndex, startIndex + itemsPerPage);
  }, [processedJobListings, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(processedJobListings.length / itemsPerPage);

  useEffect(() => {
    fetchJobListings();
  }, [fetchJobListings]);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterStatus, sortBy]);

  // Handle file selection with preview
  const handleFileSelect = useCallback((file: File) => {
    setSelectedFile(file);
    setFileName(file.name);
    
    const fileReader = new FileReader();
    fileReader.onloadend = () => {
      setPreviewUrl(fileReader.result as string);
      setForm(prev => ({ ...prev, img: fileReader.result as string }));
    };
    fileReader.readAsDataURL(file);
  }, []);

  // Handle form changes
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const target = e.target as HTMLInputElement;
    const { name, value, files } = target;
    
    if (files && files[0]) {
      handleFileSelect(files[0]);
    } else {
      setForm(prev => ({ ...prev, [name]: value }));  
      // Clear error for this field when user starts typing
      if (formErrors[name as keyof FormErrors]) {
        setFormErrors(prev => ({ ...prev, [name]: undefined }));
      }
    }
  }, [handleFileSelect, formErrors]);

  // Upload image to storage
  const uploadImage = useCallback(async (file: File): Promise<string> => {
    const storageRef = ref(storage, `jobListings/${Date.now()}_${file.name}`);
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
  }, []);

  // Delete image from storage
  const deleteImage = useCallback(async (imageUrl: string) => {
    if (imageUrl && imageUrl !== "/testpic.jpg") {
      try {
        const imageRef = ref(storage, imageUrl);
        await deleteObject(imageRef);
      } catch (error) {
        console.warn("Failed to delete old image:", error);
      }
    }
  }, []);

  // Handle publish
  const handlePublishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateForm();
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setActionType("publish");
    setConfirmMessage("Are you sure you want to publish this job listing?");
    setShowConfirmationModal(true);
  };

  const executePublish = async () => {
    updateLoadingState('publishing', true);
    try {
      let imageUrl = "/testpic.jpg";
      if (selectedFile) {
        imageUrl = await uploadImage(selectedFile);
      }

      const newJobData = {
        ...form,
        img: imageUrl,
        createdAt: serverTimestamp(),
        status: 'active' as const,
      };

      const docRef = await addDoc(collection(db, "jobListings"), newJobData);
      await updateDoc(docRef, { jobId: docRef.id });

      setJobListings(prev => [
        { ...newJobData, id: docRef.id, jobId: docRef.id, createdAt: new Date() },
        ...prev,
      ]);

      resetForm();
      showNotification("Job listing published successfully!");
    } catch (error) {
      console.error("Error publishing job: ", error);
      showNotification("Failed to publish job listing. Please try again.", 'error');
    } finally {
      updateLoadingState('publishing', false);
      setShowConfirmationModal(false);
    }
  };

  // Handle save
  const handleSave = () => {
    const errors = validateForm();
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    if (!modalJobId) {
      console.error("No job listing selected for update");
      return;
    }
    
    setActionType("save");
    setConfirmMessage("Are you sure you want to save changes to this job listing?");
    setShowConfirmationModal(true);
  };

  const executeSave = async () => {
    if (!modalJobId) return;

    updateLoadingState('saving', true);
    try {
      let imageUrl = form.img;
      
      // Handle image update
      if (selectedFile) {
        const oldJob = jobListings.find(job => job.id === modalJobId);
        if (oldJob?.img) {
          await deleteImage(oldJob.img);
        }
        imageUrl = await uploadImage(selectedFile);
      }

      const updatedData = {
        ...form,
        img: imageUrl,
        status: isExpired(form.deadline) ? 'expired' as const : 'active' as const,
      };

      const jobRef = doc(db, "jobListings", modalJobId);
      await updateDoc(jobRef, updatedData);

      setJobListings(prev =>
        prev.map(job =>
          job.id === modalJobId 
            ? { ...job, ...updatedData } 
            : job
        )
      );

      setModalJobId(null);
      setIsEditing(false);
      resetForm();
      showNotification("Job listing updated successfully!");
    } catch (error) {
      console.error("Error updating job listing: ", error);
      showNotification("Failed to update job listing. Please try again.", 'error');
    } finally {
      updateLoadingState('saving', false);
      setShowConfirmationModal(false);
    }
  };

  // Handle delete
  const handleDelete = () => {
    if (!modalJobId) return;
    setActionType("delete");
    setConfirmMessage("Are you sure you want to delete this job listing? This action cannot be undone.");
    setShowConfirmationModal(true);
  };

  const executeDelete = async () => {
    if (!modalJobId) return;

    updateLoadingState('deleting', true);
    try {
      const job = jobListings.find(job => job.id === modalJobId);
      if (job?.img) {
        await deleteImage(job.img);
      }

      await deleteDoc(doc(db, "jobListings", modalJobId));
      setJobListings(prev => prev.filter(job => job.id !== modalJobId));
      setModalJobId(null);
      showNotification("Job listing deleted successfully!");
    } catch (error) {
      console.error("Error deleting job listing: ", error);
      showNotification("Failed to delete job listing. Please try again.", 'error');
    } finally {
      updateLoadingState('deleting', false);
      setShowConfirmationModal(false);
    }
  };

  // Handle archive
  const handleArchive = (jobId: string) => {
    setActionType("archive");
    setConfirmMessage("Are you sure you want to archive this job listing? It will be moved to an archived section.");
    setShowConfirmationModal(true);
    setModalJobId(jobId);
  };

  const executeArchive = async () => {
    if (!modalJobId) return;

    updateLoadingState('archiving', true);
    try {
      const jobRef = doc(db, "jobListings", modalJobId);
      const jobSnap = await getDoc(jobRef);

      if (jobSnap.exists()) {
        const jobData = jobSnap.data();
        await setDoc(doc(db, "archiveJobListings", modalJobId), {
          ...jobData,
          archivedAt: serverTimestamp(),
        });

        await deleteDoc(jobRef);
        setJobListings(prev => prev.filter(job => job.id !== modalJobId));
        showNotification("Job listing archived successfully!");
      } else {
        showNotification("Job listing not found for archiving.", 'error');
      }
    } catch (error) {
      console.error("Error archiving job listing: ", error);
      showNotification("Failed to archive job listing. Please try again.", 'error');
    } finally {
      updateLoadingState('archiving', false);
      setShowConfirmationModal(false);
      setModalJobId(null);
    }
  };

  // Handle confirmations
  const handleConfirmAction = async () => {
    switch (actionType) {
      case "publish":
        await executePublish();
        break;
      case "save":
        await executeSave();
        break;
      case "delete":
        await executeDelete();
        break;
      case "archive":
        await executeArchive();
        break;
    }
  };

  const handleCancelConfirmation = () => {
    setShowConfirmationModal(false);
    setActionType(null);
    setModalJobId(null);
    
    if (isEditing) {
      setIsEditing(false);
      if (modalJobId) {
        const job = jobListings.find(job => job.id === modalJobId);
        if (job) {
          setForm(job);
        }
      }
    }
  };

  const handleCloseSuccessModal = () => {
    setShowSuccessModal(false);
  };

  // Edit job handler
  const handleEditJob = (jobId: string) => {
    setModalJobId(jobId);
    setIsEditing(true);
    const job = jobListings.find(job => job.id === jobId);
    if (job) {
      setForm({
        position: job.position,
        company: job.company,
        companyEmail: job.companyEmail,
        salary: job.salary,
        location: job.location,
        requirements: job.requirements,
        description: job.description,
        deadline: job.deadline,
        img: job.img,
      });
      setPreviewUrl(job.img);
      setFileName(job.img.split('/').pop() || null);
    }
  };

  // Populate form when editing
  useEffect(() => {
    if (modalJobId && !isEditing) {
      const job = jobListings.find(job => job.id === modalJobId);
      if (job) {
        setForm({
          position: job.position,
          company: job.company,
          companyEmail: job.companyEmail,
          salary: job.salary,
          location: job.location,
          requirements: job.requirements,
          description: job.description,
          deadline: job.deadline,
          img: job.img,
        });
        setPreviewUrl(job.img);
        setFileName(job.img.split('/').pop() || null);
      }
    } else if (!modalJobId) {
      resetForm();
    }
  }, [modalJobId, jobListings, resetForm, isEditing]);

  // Render form field with error
  const renderFormField = (
    id: string,
    label: string,
    type: string = "text",
    required: boolean = true,
    placeholder?: string,
    component?: "input" | "textarea"
  ) => (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {component === "textarea" ? (
        <textarea
          id={id}
          name={id}
          required={required}
          placeholder={placeholder}
          rows={3}
          className={`w-full bg-blue-100 p-2 rounded resize-none border ${
            formErrors[id as keyof FormErrors] ? 'border-red-500' : 'border-transparent'
          }`}
          value={form[id as keyof typeof form]}
          onChange={handleChange}
          disabled={modalJobId ? !isEditing : false}
        />
      ) : (
        <input
          id={id}
          name={id}
          type={type}
          required={required}
          placeholder={placeholder}
          className={`w-full bg-blue-100 p-2 rounded border ${
            formErrors[id as keyof FormErrors] ? 'border-red-500' : 'border-transparent'
          }`}
          value={form[id as keyof typeof form]}
          onChange={handleChange}
          disabled={modalJobId ? !isEditing : false}
        />
      )}
      {formErrors[id as keyof FormErrors] && (
        <p className="text-red-500 text-xs mt-1">{formErrors[id as keyof FormErrors]}</p>
      )}
    </div>
  );

  return (
    <RequireAuth>
      <div className="ml-[260px] min-h-screen p-6 bg-[#e7f0fa]">
        <div className="mb-6">
          <h1 className="text-3xl font-semibold text-gray-800">Job Listing</h1>
          <p className="text-lg text-gray-600 mt-1">
            The hub that connects job seekers with opportunities.
          </p>
        </div>

        {/* Post Job Form */}
        {!modalJobId && (
          <div className="bg-white rounded-xl shadow-md p-6 mb-8 mt-4">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Post New Job</h2>
            <form onSubmit={handlePublishSubmit} className="space-y-4">
              {renderFormField("position", "Job Position", "text", true, "Enter Job Position")}
              {renderFormField("description", "Job Description", "text", true, "Enter Job Description", "textarea")}
              
              <div className="flex gap-3 w-full">
                <div className="w-full">
                  {renderFormField("company", "Company", "text", true, "Company Name")}
                </div>
                <div className="w-full">
                  {renderFormField("companyEmail", "Company Email", "email", true, "Enter Company Email")}
                </div>
              </div>

              {renderFormField("salary", "Salary", "text", true, "Salary Offered")}
              {renderFormField("location", "Location", "text", true, "Enter Location")}
              {renderFormField("requirements", "Requirements", "text", true, "Enter Job Requirements")}
              {renderFormField("deadline", "Deadline", "date", true)}

              <div>
                <label htmlFor="img" className="block text-sm font-semibold text-gray-700 mb-1">
                  Picture
                </label>
                <div className="w-full border border-gray-300 rounded-md h-10 flex items-center overflow-hidden">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-[#DBEAFE] px-5 h-full text-sm font-medium text-gray-700 hover:bg-[#C5D8F1] flex-shrink-0 transition-colors"
                  >
                    Choose File
                  </button>
                  <span className="text-sm text-gray-600 px-3 truncate w-full text-left">
                    {fileName || "No file chosen"}
                  </span>
                  <input
                    type="file"
                    id="img"
                    name="img"
                    ref={fileInputRef}
                    className="hidden"
                    onChange={handleChange}
                    accept="image/*"
                  />
                </div>
                {previewUrl && (
                  <div className="mt-2">
                    <Image 
                      src={previewUrl} 
                      alt="Preview" 
                      width={100} 
                      height={100} 
                      className="rounded border"
                      unoptimized 
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-4 mt-6">
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-300 text-gray-800 px-6 py-2 rounded hover:bg-gray-400 transition-colors"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  disabled={loadingStates.publishing}
                  className="bg-[#1167B1] text-white px-6 py-2 rounded hover:bg-[#0A4F9E] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loadingStates.publishing ? "Publishing..." : "Publish"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Edit Job Form */}
        {modalJobId && isEditing && (
          <div className="bg-white rounded-xl shadow-md p-6 mb-8 mt-4">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Edit Job Listing</h2>
            <div className="space-y-4">
              {renderFormField("position", "Job Position", "text", true, "Enter Job Position")}
              {renderFormField("description", "Job Description", "text", true, "Enter Job Description", "textarea")}
              

              <div className="flex gap-3 w-full">
                <div className="w-full">
                  {renderFormField("company", "Company", "text", true, "Company Name")}
                </div>
                <div className="w-full">
                  {renderFormField("companyEmail", "Company Email", "email", true, "Enter Company Email")}
                </div>
              </div>

              {renderFormField("salary", "Salary", "text", true, "Salary Offered")}
              {renderFormField("location", "Location", "text", true, "Enter Location")}
              {renderFormField("requirements", "Requirements", "text", true, "Enter Job Requirements")}
              {renderFormField("deadline", "Deadline", "date", true)}

              <div>
                <label htmlFor="img-edit" className="block text-sm font-semibold text-gray-700 mb-1">
                  Picture
                </label>
                <div className="w-full border border-gray-300 rounded-md h-10 flex items-center overflow-hidden">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-[#DBEAFE] px-5 h-full text-sm font-medium text-gray-700 hover:bg-[#C5D8F1] flex-shrink-0 transition-colors"
                  >
                    Choose File
                  </button>
                  <span className="text-sm text-gray-600 px-3 truncate w-full text-left">
                    {fileName || "No file chosen"}
                  </span>
                  <input
                    type="file"
                    id="img-edit"
                    name="img"
                    ref={fileInputRef}
                    className="hidden"
                    onChange={handleChange}
                    accept="image/*"
                  />
                </div>
                {previewUrl && (
                  <div className="mt-2">
                    <Image 
                      src={previewUrl} 
                      alt="Preview" 
                      width={100} 
                      height={100} 
                      className="rounded border"
                      unoptimized 
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-4 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setModalJobId(null);
                    resetForm();
                  }}
                  className="bg-gray-300 text-gray-800 px-6 py-2 rounded hover:bg-gray-400 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={loadingStates.saving}
                  className="bg-[#1167B1] text-white px-6 py-2 rounded hover:bg-[#0A4F9E] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loadingStates.saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Search and Filter Controls */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex-1 min-w-[200px]">
              <input
                type="text"
                placeholder="Search jobs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <div className="flex gap-2">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as 'all' | 'active' | 'expired')}
                className="p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="expired">Expired</option>
              </select>
              
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'deadline')}
                className="p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="deadline">By Deadline</option>
              </select>
            </div>
          </div>
        </div>

        {/* Job Listings Grid */}
        {loadingStates.fetching ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Loading job listings...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-6">
              {paginatedJobListings.map((job) => (
                <div key={job.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative">
                    <img
                      src={job.img || "/testpic.jpg"}
                      alt={job.position}
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute top-2 right-2 z-10">
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          job.status === 'expired' 
                            ? 'bg-red-100 text-red-800' 
                            : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {job.status === 'expired' ? 'Expired' : 'Active'}
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 text-lg mb-2 line-clamp-2">
                      {job.position}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2">{job.company}</p>
                    <p className="text-sm text-gray-700 leading-tight line-clamp-3">
                      {job.description}
                    </p>
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <p className="text-xs text-gray-500">
                        Deadline: {new Date(job.deadline).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-gray-500">
                        Location: {job.location}
                      </p>
                    </div>
                  </div>

                  {/* Edit & Delete Actions */}
                  <div className="flex gap-2 justify-center mb-4">
                    <button
                      onClick={() => handleEditJob(job.id)}
                      className="px-4 py-2 text-white bg-blue-500 rounded-md hover:bg-blue-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete()}
                      className="px-4 py-2 text-white bg-red-600 rounded-md hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-between items-center mt-6">
                <button
                  className={`px-4 py-2 text-white rounded-md transition-colors ${
                    currentPage === 1 
                      ? 'bg-gray-400 cursor-not-allowed' 
                      : 'bg-[#1167B1] hover:bg-[#0A4F9E]'
                  }`}
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>

                <div className="flex gap-1">
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        className={`px-3 py-2 text-sm rounded-md transition-colors ${
                          currentPage === pageNum
                            ? 'bg-[#1167B1] text-white'
                            : 'bg-white text-[#1167B1] border border-[#1167B1] hover:bg-[#EFF8FF]'
                        }`}
                        onClick={() => setCurrentPage(pageNum)}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  className={`px-4 py-2 text-white rounded-md transition-colors ${
                    currentPage === totalPages
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-[#1167B1] hover:bg-[#0A4F9E]'
                  }`}
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Confirmation Modal */}
      {showConfirmationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-lg shadow-2xl text-center max-w-md mx-4">
            <div className="mb-4">
              {actionType === 'delete' && (
                <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                  </svg>
                </div>
              )}
              {actionType === 'archive' && (
                <div className="w-16 h-16 mx-auto mb-4 bg-orange-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8l6 6 6-6"></path>
                  </svg>
                </div>
              )}
              {(actionType === 'publish' || actionType === 'save') && (
                <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                  </svg>
                </div>
              )}
            </div>
            
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Confirm Action</h3>
            <p className="text-gray-600 mb-6">{confirmMessage}</p>
            
            <div className="flex gap-3 justify-center">
              <button
                onClick={handleCancelConfirmation}
                className="px-6 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAction}
                disabled={Object.values(loadingStates).some(Boolean)}
                className={`px-6 py-2 text-white rounded-md transition-colors disabled:opacity-50 ${
                  actionType === 'delete' 
                    ? 'bg-red-600 hover:bg-red-700' 
                    : actionType === 'archive'
                    ? 'bg-orange-600 hover:bg-orange-700'
                    : 'bg-[#1167B1] hover:bg-[#0A4F9E]'
                }`}
              >
                {Object.values(loadingStates).some(Boolean) ? "Processing..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success/Error Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-[100]">
          <div className="bg-white p-6 rounded-lg shadow-2xl text-center max-w-md mx-4">
            <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Success!</h3>
            <p className="text-gray-600 mb-6">{confirmMessage}</p>
            <button
              onClick={handleCloseSuccessModal}
              className="px-6 py-2 bg-[#1167B1] text-white rounded-md hover:bg-[#0A4F9E] transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

      <Navbar />
    </RequireAuth>
  );
}
