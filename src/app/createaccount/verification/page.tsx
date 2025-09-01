'use client';

import Image from 'next/image';
import { useState } from 'react';
import { db, storage, auth } from '@/app/Firebase/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';

export default function VerificationPage() {
  const [files, setFiles] = useState<{ front: File | null; back: File | null; selfie: File | null }>({
    front: null,
    back: null,
    selfie: null,
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showConfirmAllModal, setShowConfirmAllModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = (type: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFiles((prev) => ({ ...prev, [type]: file }));
  };

  const handleRemoveFile = (type: string) => () => {
    setFiles((prev) => ({ ...prev, [type]: null }));
  };

  const handleSubmit = () => {
    if (!files.front || !files.back || !files.selfie) {
      setShowErrorModal(true);
    } else {
      setShowConfirmAllModal(true);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setShowErrorModal(false);
  };

  const handleConfirmAllActions = async () => {
    if (!files.front || !files.back || !files.selfie) return;
    setLoading(true);

    try {
      const user = auth.currentUser;
      if (!user) throw new Error('User not logged in');

      const uploadFile = async (file: File, type: string) => {
        const fileRef = ref(storage, `verification/${user.uid}/${type}-${Date.now()}_${file.name}`);
        const uploadTask = uploadBytesResumable(fileRef, file);
        return new Promise<string>((resolve, reject) => {
          uploadTask.on(
            'state_changed',
            null,
            (error) => reject(error),
            async () => {
              const url = await getDownloadURL(uploadTask.snapshot.ref);
              resolve(url);
            }
          );
        });
      };

      const frontUrl = await uploadFile(files.front, 'front');
      const backUrl = await uploadFile(files.back, 'back');
      const selfieUrl = await uploadFile(files.selfie, 'selfie');

      await updateDoc(doc(db, 'adminUsers', user.uid), {
        frontIdUrl: frontUrl,
        backIdUrl: backUrl,
        selfieUrl: selfieUrl,
        verified: false,
        verificationSubmittedAt: serverTimestamp(),
      });

      setShowConfirmAllModal(false);
      setIsModalOpen(true);
      setFiles({ front: null, back: null, selfie: null });
    } catch (error) {
      console.error('Error uploading files:', error);
    } finally {
      setLoading(false);
    }
  };

  const FileUploadCard = ({ type, file }: { type: string; file: File | null }) => (
    <div className="w-full max-w-xs sm:w-64 h-44">
      <label className="relative border-2 border-dashed border-gray-300 rounded-xl w-full h-full flex flex-col items-center justify-center cursor-pointer bg-gray-50 hover:border-blue-400 hover:bg-gray-100 transition-all duration-200">
        {file ? (
          <div className="relative w-full h-full">
            <Image
              src={URL.createObjectURL(file)}
              alt={`${type} file`}
              fill
              className="object-cover rounded-xl"
            />
            <button
              onClick={handleRemoveFile(type)}
              className="absolute top-2 right-2 bg-red-600 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-700 transition"
            >
              X
            </button>
          </div>
        ) : (
          <div className="text-center">
            <Image src="/imageiconverification.svg" alt="Icon" width={40} height={40} className="mx-auto" />
            <span className="text-lg mt-4 capitalize text-gray-700 font-medium">Upload {type}</span>
          </div>
        )}
        {!file && <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload(type)} />}
      </label>
    </div>
  );

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-white text-black">
      {/* Left Image */}
      <div className="w-full md:w-1/3 relative h-64 md:h-auto hidden md:block">
        <Image src="/RegisterPicture.png" alt="Register" fill className="object-cover rounded-r-xl" priority />
      </div>

      {/* Right Side */}
      <div className="w-full md:w-2/3 p-6 sm:p-12 flex flex-col items-center">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-blue-900 mb-8 text-center">
          VERIFY YOUR ACCOUNT
        </h1>

        {/* ID Upload */}
        <div className="mb-12 w-full flex flex-col items-center">
          <h2 className="text-2xl font-semibold mb-2 text-center">Upload a Photo of Your Valid ID</h2>
          <p className="text-gray-500 italic mb-6 text-center max-w-md">
            Kindly upload a valid government-issued ID. You must upload both front and back.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-6 sm:gap-12">
            <FileUploadCard type="front" file={files.front} />
            <FileUploadCard type="back" file={files.back} />
          </div>
        </div>

        {/* Selfie Upload */}
        <div className="mb-12 w-full flex flex-col items-center">
          <h2 className="text-2xl font-semibold mb-2 text-center">Upload a Selfie With Your ID</h2>
          <p className="text-gray-500 italic mb-6 text-center max-w-md">
            Upload a selfie clearly showing your face alongside a valid ID.
          </p>
          <div className="flex justify-center">
            <FileUploadCard type="selfie" file={files.selfie} />
          </div>
        </div>

        {/* Submit Button */}
        <button
          className="w-full max-w-md bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg transition-colors duration-200 disabled:opacity-50"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? 'UPLOADING...' : 'SUBMIT VERIFICATION'}
        </button>
      </div>

      {/* Error Modal */}
      {showErrorModal && (
        <Modal title="Please Upload All Required Files" onClose={handleCloseModal} bgColor="bg-red-500" />
      )}

      {/* Confirm Modal */}
      {showConfirmAllModal && (
        <ConfirmModal onConfirm={handleConfirmAllActions} onCancel={() => setShowConfirmAllModal(false)} />
      )}

      {/* Success Modal */}
      {isModalOpen && (
        <Modal
          title="WAIT FOR THE APPROVAL"
          message="Your documents have been submitted. Please wait for approval."
          onClose={() => {
            handleCloseModal();
            window.location.href = '/';
          }}
          bgColor="bg-green-600"
          isSuccess
        />
      )}
    </div>
  );
}

// Generic Modal Component
const Modal = ({ title, message, onClose, bgColor = 'bg-white', isSuccess = false }: any) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
    <div className={`rounded-2xl w-full max-w-md p-8 shadow-lg text-center ${bgColor} text-white`}>
      <h2 className="text-2xl font-bold mb-4">{title}</h2>
      {message && <p className="mb-6 text-white">{message}</p>}
      <button onClick={onClose} className={`px-6 py-2 rounded-lg font-semibold hover:opacity-80 transition ${isSuccess ? 'bg-white text-black' : 'bg-yellow-400 text-black'}`}>
        CLOSE
      </button>
    </div>
  </div>
);

// Confirm Modal Component
const ConfirmModal = ({ onConfirm, onCancel }: any) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
    <div className="bg-white text-black rounded-2xl w-full max-w-md p-8 shadow-lg text-center">
      <h2 className="text-2xl font-bold mb-6">Confirm Upload?</h2>
      <div className="flex justify-center gap-4">
        <button onClick={onCancel} className="bg-gray-300 px-6 py-2 rounded-lg hover:bg-gray-400">
          Cancel
        </button>
        <button onClick={onConfirm} className="bg-green-500 px-6 py-2 rounded-lg hover:bg-green-600 text-white font-semibold">
          Confirm
        </button>
      </div>
    </div>
  </div>
);
