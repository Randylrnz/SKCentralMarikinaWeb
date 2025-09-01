'use client';

import Image from 'next/image';
import { useState } from 'react';
import { db, storage } from '@/app/Firebase/firebase';
import { addDoc, collection, Timestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export default function SKPresidentApproval() {
  const [files, setFiles] = useState<{
    front: File | null;
    back: File | null;
    selfie: File | null;
    certification: File | null;
  }>({
    front: null,
    back: null,
    selfie: null,
    certification: null,
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showConfirmAllModal, setShowConfirmAllModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [loading, setLoading] = useState(false);

  // File upload handler
  const handleFileUpload = (type: keyof typeof files) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFiles((prev) => ({ ...prev, [type]: file }));
  };

  // Remove uploaded file
  const handleRemoveFile = (type: keyof typeof files) => () => {
    setFiles((prev) => ({ ...prev, [type]: null }));
  };

  // Submit handler
  const handleSubmit = () => {
    if (!files.front || !files.back || !files.selfie || !files.certification) {
      setShowErrorModal(true);
    } else {
      setShowConfirmAllModal(true);
    }
  };

  // Close modals
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setShowErrorModal(false);
  };

  // Confirm submission
  const handleConfirmAllActions = async () => {
    if (!files.front || !files.back || !files.selfie || !files.certification) return;
    setLoading(true);

    try {
      const uploadFile = async (file: File) => {
        const fileRef = ref(storage, `sk-approvals/${Date.now()}_${file.name}`);
        await uploadBytes(fileRef, file);
        return await getDownloadURL(fileRef);
      };

      const frontUrl = await uploadFile(files.front);
      const backUrl = await uploadFile(files.back);
      const selfieUrl = await uploadFile(files.selfie);
      const certificationUrl = await uploadFile(files.certification);

      await addDoc(collection(db, 'skPresidentApprovals'), {
        frontIdUrl: frontUrl,
        backIdUrl: backUrl,
        selfieUrl: selfieUrl,
        certificationUrl: certificationUrl,
        status: 'pending',
        createdAt: Timestamp.now(),
      });

      setShowConfirmAllModal(false);
      setIsModalOpen(true);
      setFiles({ front: null, back: null, selfie: null, certification: null });
    } catch (error) {
      console.error('Error uploading files:', error);
    } finally {
      setLoading(false);
    }
  };

  // Reusable file upload box
  const UploadBox = ({
    type,
    label,
  }: {
    type: keyof typeof files;
    label: string;
  }) => (
    <label className="relative border border-blue-900 rounded w-72 h-44 flex flex-col items-center justify-center cursor-pointer">
      {files[type] ? (
        <div className="relative w-full h-full">
          <Image
            src={URL.createObjectURL(files[type] as File)}
            alt={label}
            fill
            className="object-cover rounded"
          />
          <button
            onClick={handleRemoveFile(type)}
            className="absolute top-2 right-2 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center"
          >
            X
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center">
          <Image src="/imageiconverification.svg" alt="Icon" width={24} height={24} />
          <span className="text-sm text-center mt-2">{label}</span>
        </div>
      )}
      {!files[type] && (
        <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload(type)} />
      )}
    </label>
  );

  return (
    <div className="flex min-h-screen">
      {/* Left Image */}
      <div className="w-1/4 relative">
        <Image src="/RegisterPicture.png" alt="Register" fill className="object-cover" priority />
      </div>

      {/* Right Form */}
      <div className="w-3/4 bg-white p-8">
        {/* Front & Back ID */}
        <h2 className="text-xl font-semibold text-blue-900 text-center">UPLOAD A PHOTO OF YOUR VALID ID</h2>
        <p className="mb-4 text-center text-gray text-sm italic">
          Kindly upload a valid government-issued ID (front and back).
        </p>
        <div className="flex justify-center gap-4 mb-8">
          <UploadBox type="front" label="Upload the Front of ID" />
          <UploadBox type="back" label="Upload the Back of ID" />
        </div>

        {/* Selfie */}
        <h2 className="text-xl font-semibold text-blue-900 text-center">UPLOAD A SELFIE WITH YOUR ID</h2>
        <p className="mb-4 text-center text-gray text-sm italic">
          Upload a selfie clearly showing your face with a valid ID.
        </p>
        <div className="flex justify-center mb-8">
          <UploadBox type="selfie" label="Upload Picture" />
        </div>

        {/* Certification */}
        <h2 className="text-xl font-semibold text-blue-900 text-center">UPLOAD THE CERTIFICATION FOR YOUR POSITION</h2>
        <p className="mb-4 text-center text-gray text-sm italic">
          Kindly upload the certificate you received after the election.
        </p>
        <div className="flex justify-center mb-8">
          <UploadBox type="certification" label="Upload Certification" />
        </div>

        {/* Submit Button */}
        <div className="flex justify-center">
          <button
            className="w-full bg-[#002C84] text-white font-bold py-4 rounded hover:bg-blue-900 transition disabled:opacity-50"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? 'UPLOADING...' : 'SIGN UP'}
          </button>
        </div>
      </div>

      {/* Error Modal */}
      {showErrorModal && (
        <div className="fixed inset-0 bg-opacity-50 backdrop-blur-sm flex justify-center items-center z-50">
          <div className="bg-[#e7f0fa] rounded-2xl w-[450px] p-6 shadow-lg border-2 border-[#0A2F7A] relative">
            <button
              onClick={handleCloseModal}
              className="absolute top-4 right-4 text-white bg-red-600 rounded-full w-6 h-6 flex items-center justify-center"
            >
              X
            </button>
            <h2 className="text-2xl font-bold text-[#0A2F7A] text-center mb-4">
              Please Upload All Required Files
            </h2>
            <p className="text-sm text-gray-600 text-center mb-4">
              You must upload front/back ID, a selfie with your ID, and your certification.
            </p>
            <div className="flex justify-center">
              <button
                onClick={handleCloseModal}
                className="w-[48%] bg-[#FCD116] text-black text-xl font-semibold py-3 rounded-md"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Modal */}
      {showConfirmAllModal && (
        <div className="fixed inset-0 bg-opacity-30 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-[#e7f0fa] rounded-2xl w-[450px] p-6 shadow-lg border-2 border-[#0A2F7A] relative">
            <button
              onClick={() => setShowConfirmAllModal(false)}
              className="absolute top-4 right-4 text-white bg-red-600 rounded-full w-6 h-6 flex items-center justify-center"
            >
              X
            </button>
            <h2 className="text-2xl font-bold text-[#0A2F7A] text-center mb-4">
              Are you sure you want to submit for SK President approval?
            </h2>
            <div className="flex justify-between">
              <button
                onClick={() => setShowConfirmAllModal(false)}
                className="w-[48%] bg-[#FCD116] text-black text-xl font-semibold py-3 rounded-md"
              >
                Close
              </button>
              <button
                onClick={handleConfirmAllActions}
                className="w-[48%] bg-[#1167B1] text-white text-xl font-semibold py-3 rounded-md"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-opacity-50 backdrop-blur-sm flex justify-center items-center z-50">
          <div className="bg-blue-900 text-white rounded-lg w-96 p-6 text-center font-bold">
            <h2 className="text-2xl mb-4">WAIT FOR THE APPROVAL</h2>
            <p className="mb-4">
              Your application has been submitted. The SK Federation President will review it.
            </p>
            <button
              onClick={() => {
                handleCloseModal();
                window.location.href = '/';
              }}
              className="bg-white text-black px-6 py-2 rounded-lg"
            >
              CLOSE WINDOW
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
