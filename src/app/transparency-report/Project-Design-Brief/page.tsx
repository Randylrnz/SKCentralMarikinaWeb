"use client";
import { useState } from 'react';
import Link from 'next/link';
import Navbar from "../../Components/Navbar";

const ProjectDesignBrief = () => {
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    reason: '',
    goal: '',
    participants: '',
    activityDetails: '',
    plan: '',
    activityType: '',
    budget: '',
  });

  const [alertMessage, setAlertMessage] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleGenerate = () => {
    if (Object.values(formData).includes('')) {
      alert('Please fill in all the fields before proceeding.');
    } else {
      const isConfirmed = window.confirm('Are you sure you want to generate the report?');
      if (isConfirmed) {
        alert('File is being generated. Please wait while the system directs you to the page');
        setTimeout(() => {
          window.location.href = '/transparency-report/Project-Design-Brief/PDBFile';
        }, 3000);
      } else {
        setAlertMessage('You cancelled the generation process.');
      }
    }
  };

  return (
    <div className="ml-[260px] min-h-screen p-6 bg-[#e7f0fa] overflow-auto">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-gray-800">Transparency Report</h1>
        <p className="text-lg text-gray-600 mt-1">
          Create reports and activities for internal tracking.
        </p>
      </div>

      {/* Report Form */}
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

        {/* Form Section */}
        <div className="p-6">
          {alertMessage && (
            <div className="bg-red-100 text-red-700 p-4 mb-4 rounded">
              {alertMessage}
            </div>
          )}
          <div className="space-y-4">
            {/* Title */}
            <div>
              <label className="block text-lg font-semibold text-gray-700">What is the title of your activity?</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="mt-1 block w-full p-3 border border-gray-300 rounded-lg"
              />
            </div>

            {/* Location */}
            <div>
              <label className="block text-lg font-semibold text-gray-700">Where will the activity take place?</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                placeholder="Example: Youth of Municipality of Marikina / Expected of ## participants"
                className="mt-1 block w-full p-3 border border-gray-300 rounded-lg placeholder:text-sm placeholder:italic placeholder:text-gray-500"
              />
            </div>

            {/* Reason */}
            <div>
              <label className="block text-lg font-semibold text-gray-700">Why are you doing this activity?</label>
              <input
                type="text"
                name="reason"
                value={formData.reason}
                onChange={handleInputChange}
                placeholder="Example: To engage the community in meaningful discussions."
                className="mt-1 block w-full p-3 border border-gray-300 rounded-lg placeholder:text-sm placeholder:italic placeholder:text-gray-500"
              />
            </div>

            {/* Goal */}
            <div>
              <label className="block text-lg font-semibold text-gray-700">What do you want to achieve?</label>
              <input
                type="text"
                name="goal"
                value={formData.goal}
                onChange={handleInputChange}
                placeholder="Example: Increase awareness about environmental issues."
                className="mt-1 block w-full p-3 border border-gray-300 rounded-lg placeholder:text-sm placeholder:italic placeholder:text-gray-500"
              />
            </div>

            {/* Participants */}
            <div>
              <label className="block text-lg font-semibold text-gray-700">Who will join the activity?</label>
              <input
                type="text"
                name="participants"
                value={formData.participants}
                onChange={handleInputChange}
                placeholder="Example: Youth of Municipality of Marikina / Expected of ## participants"
                className="mt-1 block w-full p-3 border border-gray-300 rounded-lg placeholder:text-sm placeholder:italic placeholder:text-gray-500"
              />
            </div>

            {/* Activity Details */}
            <div>
              <label className="block text-lg font-semibold text-gray-700">What will happen in the activity?</label>
              <input
                type="text"
                name="activityDetails"
                value={formData.activityDetails}
                onChange={handleInputChange}
                placeholder="Example: The activity will consist of various workshops, seminars, and community service projects."
                className="mt-1 block w-full p-3 border border-gray-300 rounded-lg placeholder:text-sm placeholder:italic placeholder:text-gray-500"
              />
            </div>

            {/* Plan */}
            <div>
              <label className="block text-lg font-semibold text-gray-700">How will you plan and organize this activity?</label>
              <input
                type="text"
                name="plan"
                value={formData.plan}
                onChange={handleInputChange}
                placeholder="Example: We will divide the tasks among team members, set deadlines, and assign roles."
                className="mt-1 block w-full p-3 border border-gray-300 rounded-lg placeholder:text-sm placeholder:italic placeholder:text-gray-500"
              />
            </div>

            {/* Activity Type */}
            <div>
              <label className="block text-lg font-semibold text-gray-700">What activity type will you implement?</label>
              <input
                type="text"
                name="activityType"
                value={formData.activityType}
                onChange={handleInputChange}
                placeholder="Example: Community service, workshops, and seminars."
                className="mt-1 block w-full p-3 border border-gray-300 rounded-lg placeholder:text-sm placeholder:italic placeholder:text-gray-500"
              />
            </div>

            {/* Budget */}
            <div>
              <label className="block text-lg font-semibold text-gray-700">List your budget and cost for each item.</label>
              <input
                type="text"
                name="budget"
                value={formData.budget}
                onChange={handleInputChange}
                placeholder="Example: P500 for supplies, P1000 for transportation."
                className="mt-1 block w-full p-3 border border-gray-300 rounded-lg placeholder:text-sm placeholder:italic placeholder:text-gray-500"
              />
            </div>
          </div>

          {/* Generate Button */}
          <div className="mt-6 text-center">
            <button
              onClick={handleGenerate}
              className="px-6 py-3 text-white bg-[#1167B1] rounded-lg hover:bg-[#0c5b8d] focus:outline-none"
            >
              Generate
            </button>
          </div>
        </div>
      </div>
              <Navbar></Navbar>
    </div>
  );
};

export default ProjectDesignBrief;
