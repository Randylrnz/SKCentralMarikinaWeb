'use client';

import { useState } from 'react';
import Image from 'next/image';

// --- Firebase Imports ---
import { auth, db } from '@/app/Firebase/firebase';
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp, collection, query, where, getDocs } from "firebase/firestore";

type FormFields = {
  fullName: string;
  email: string;
  phoneNumber: string;
  birthday: string;
  position: string;
  region: string;
  cityMunicipality: string;
  barangay: string;
  gender: 'MALE' | 'FEMALE' | 'PREFER NOT TO SAY';
  password: string;
};

// Barangay to Number Mapping
const barangayMapping: { [key: string]: number } = {
  'Barangka': 1,
  'Calumpang': 2,
  'Concepcion Dos': 3,
  'Concepcion Uno': 4,
  'Fortune': 5,
  'Industrial Valley Complex (IVC)': 6,
  'Jesus Dela Peña': 7,
  'Malanday': 8,
  'Marikina Heights': 9,
  'Nangka': 10,
  'Parang': 11,
  'San Roque': 12,
  'Santa Elena': 13,
  'Santo Niño': 14,
  'Tañong': 15,
  'Tumana': 16,
};

export default function RegistrationPage() {
  const [formData, setFormData] = useState<FormFields>({
    fullName: '',
    email: '',
    phoneNumber: '',
    birthday: '',
    position: '',
    region: 'NCR', // Fixed Region
    cityMunicipality: 'Marikina', // Defaulted
    barangay: '',
    gender: 'PREFER NOT TO SAY',
    password: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleGenderChange = (gender: 'MALE' | 'FEMALE' | 'PREFER NOT TO SAY') => {
    setFormData({
      ...formData,
      gender,
    });
  };

  const handleContinueClick = async () => {
    for (const key in formData) {
      if (!formData[key as keyof FormFields]) {
        setError("Please fill out all fields.");
        return;
      }
    }

    if (!barangayMapping[formData.barangay]) {
      setError("Please select a valid barangay.");
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      // Generate UNIQUE SK ID
      let skId: string;
      let isIdUnique = false;

      while (!isIdUnique) {
        const randomNumber = Math.floor(10000 + Math.random() * 90000);
        const barangayNumber = barangayMapping[formData.barangay].toString().padStart(2, '0');
        const potentialSkId = `SKA-${randomNumber}-MR-${barangayNumber}`;

        const usersRef = collection(db, "adminUsers");
        const q = query(usersRef, where("skId", "==", potentialSkId));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
          skId = potentialSkId;
          isIdUnique = true;
        }
      }

      // Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );
      const user = userCredential.user;

      // Prepare Firestore data
      // MODIFICATION: The 'password' property is no longer destructured out.
      const { region, cityMunicipality, barangay, ...rest } = formData;

      const userDocData = {
        uid: user.uid,
        skId: skId!,
        ...rest, // 'rest' now includes the password
        address: {
          region,
          cityMunicipality,
          barangay,
        },
        createdAt: serverTimestamp(),
      };

      // Save to Firestore
      await setDoc(doc(db, "adminUsers", user.uid), userDocData);

      // Redirect
      if (formData.position === "President") {
        window.location.href = "/createaccount/verificationforpresident";
      } else {
        window.location.href = "/createaccount/verification";
      }

    } catch (error: any) {
      if (error.code === "auth/email-already-in-use") {
        setError("This email is already registered.");
      } else if (error.code === "auth/weak-password") {
        setError("Password should be at least 6 characters long.");
      } else {
        console.error("Registration Error:", error);
        setError("Failed to register. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left Side Image */}
      <div className="w-1/3 relative hidden md:block">
        <Image
          src="/RegisterPicture.png"
          alt="Register"
          fill
          priority
        />
      </div>

      {/* Right Side Form */}
      <div className="w-full bg-white flex items-center justify-center p-6">
        <div className="w-full text-black max-w-full">
          <h1 className="text-3xl font-extrabold text-blue-900 mb-4">REGISTRATION</h1>

          <form onSubmit={(e) => e.preventDefault()}>

            {/* Full Name */}
            <div className="mb-3">
              <label className="block text-sm font-bold text-blue-900 mb-2">FULL NAME</label>
              <input
                type="text"
                name="fullName"
                className="w-full border border-blue-900 rounded px-4 py-3 text-sm outline-none"
                value={formData.fullName}
                onChange={handleInputChange}
                required
              />
            </div>

            {/* Email & Phone */}
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-sm font-bold text-blue-900 mb-2">EMAIL</label>
                <input
                  type="email"
                  name="email"
                  className="w-full border border-blue-900 rounded px-4 py-3 text-sm outline-none"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-blue-900 mb-2">PHONE NUMBER</label>
                <input
                  type="tel"
                  name="phoneNumber"
                  className="w-full border border-blue-900 rounded px-4 py-3 text-sm outline-none"
                  value={formData.phoneNumber}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            {/* Birthday & Position */}
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-sm font-bold text-blue-900 mb-2">BIRTHDAY</label>
                <input
                  type="date"
                  name="birthday"
                  className="w-full border border-blue-900 rounded px-4 py-3 text-sm outline-none"
                  value={formData.birthday}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-blue-900 mb-2">POSITION</label>
                <select
                  name="position"
                  className="w-full border border-blue-900 rounded px-4 py-3 text-sm outline-none"
                  value={formData.position}
                  onChange={handleInputChange}
                  required
                >
                  <option value="" disabled>Select Position</option>
                  <option value="President">President</option>
                  <option value="Vice President">Vice President</option>
                  <option value="Secretary">Secretary</option>
                  <option value="Treasurer">Treasurer</option>
                  <option value="Auditor">Auditor</option>
                  <option value="Sgt. At Arm.">Sgt. At Arm.</option>
                  <option value="SK Chairperson">SK Chairperson</option>
                </select>
              </div>
            </div>

            {/* Region (Fixed) */}
            <div className="mb-3">
              <label className="block text-sm font-bold text-blue-900 mb-2">REGION</label>
              <input
                type="text"
                name="region"
                className="w-full border border-blue-900 rounded px-4 py-3 text-sm outline-none bg-gray-100"
                value="NCR"
                readOnly
              />
            </div>

            {/* City/Municipality & Barangay */}
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-sm font-bold text-blue-900 mb-2">CITY/MUNICIPALITY</label>
                <input
                  type="text"
                  name="cityMunicipality"
                  className="w-full border border-blue-900 rounded px-4 py-3 text-sm outline-none"
                  value={formData.cityMunicipality}
                  readOnly
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-blue-900 mb-2">BARANGAY</label>
                <select
                  name="barangay"
                  className="w-full border border-blue-900 rounded px-4 py-3 text-sm outline-none"
                  value={formData.barangay}
                  onChange={handleInputChange}
                  required
                >
                  <option value="" disabled>Select Barangay</option>
                  {Object.keys(barangayMapping).map((barangayName) => (
                    <option key={barangayName} value={barangayName}>
                      {barangayName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Gender */}
            <div className="mb-5">
              <label className="block text-sm font-bold text-blue-900 mb-3">GENDER</label>
              <div className="flex gap-3">
                {['MALE', 'FEMALE', 'PREFER NOT TO SAY'].map((option) => (
                  <button
                    key={option}
                    type="button"
                    className={`border border-blue-900 rounded px-5 py-3 text-sm font-semibold flex-1 ${formData.gender === option ? 'bg-blue-900 text-white' : 'text-blue-900'}`}
                    onClick={() => handleGenderChange(option as 'MALE' | 'FEMALE' | 'PREFER NOT TO SAY')}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            {/* Password */}
            <div className="mb-8">
              <label className="block text-sm font-bold text-blue-900 mb-2">PASSWORD</label>
              <input
                type="password"
                name="password"
                className="w-full border border-blue-900 rounded px-4 py-3 text-sm outline-none"
                value={formData.password}
                onChange={handleInputChange}
                required
              />
            </div>

            {/* Error */}
            {error && <p className="text-red-500 text-sm text-center mb-4">{error}</p>}

            {/* Continue */}
            <button
              type="button"
              className="w-full bg-[#002C84] text-white font-bold py-4 rounded hover:bg-blue-900 transition disabled:bg-gray-400"
              onClick={handleContinueClick}
              disabled={isLoading}
            >
              {isLoading ? 'CREATING ACCOUNT...' : 'CONTINUE'}
            </button>
          </form>

          {/* Already Have Account */}
          <a href="/">
            <p className="mt-4 text-center text-sm text-blue-900 cursor-pointer hover:underline">
              Already have an Account
            </p>
          </a>
        </div>
      </div>
    </div>
  );
}