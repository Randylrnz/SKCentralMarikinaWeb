"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Navbar from "../Components/Navbar";

// Mock data fetching function, to be replaced with actual backend API call
const fetchPodcasts = async () => {
  return [
    {
      title: "LET'S TALK ABOUT HIV",
      description: "Awareness on HIV",
      host: "Randy Lorenzo",
      status: "Live",
      type: "happeningNow",
      date: "2025-08-31", // Today's date
    },
    {
      title: "PRIDE MONTH",
      description: "Gender Inequality",
      host: "Aldouz Alejandro",
      status: "Live",
      type: "happeningNow",
      date: "2025-08-31", // Today's date
    },
    {
      title: "AUsome Youth",
      description: "Awareness on Autism",
      host: "Gerick Hernandez",
      status: "Live",
      type: "happeningNow",
      date: "2025-08-31", // Today's date
    },
    {
      title: "LET'S TALK ABOUT HIV",
      description: "Awareness on HIV",
      host: "Randy Lorenzo",
      status: "Happening Soon",
      type: "happeningSoon",
      date: "2025-08-31", // Tomorrow's date
    },
    {
      title: "PRIDE MONTH",
      description: "Gender Inequality",
      host: "Aldouz Alejandro",
      status: "Happening Soon",
      type: "happeningSoon",
      date: "2025-08-31", // Tomorrow's date
    },
  ];
};

const PodcastSection = ({ userRole }: { userRole: string }) => {
  const [podcasts, setPodcasts] = useState<any[]>([]);

  useEffect(() => {
    const loadPodcasts = async () => {
      const data = await fetchPodcasts();
      setPodcasts(data);
    };
    loadPodcasts();
  }, []);

  const today = new Date().toISOString().split("T")[0];
  const happeningNow = podcasts.filter((podcast) => podcast.date === today);
  const happeningSoon = podcasts.filter((podcast) => podcast.date > today);

  return (
    <div className="ml-[260px] min-h-screen p-6 bg-[#e7f0fa] flex flex-col gap-6 overflow-auto">
      <div className="title-section">
        <h1 className="text-3xl font-semibold text-gray-800">Podcast</h1>
        <p className="text-lg text-gray-600 mt-1">
          The hub that connects kabataan with career opportunities and employers.
        </p>
      </div>

      <div className="filter-section bg-white rounded-xl shadow-lg overflow-hidden p-6 flex flex-col gap-6">
        <div className="happening-now flex flex-col gap-4">
          <div className="text-xl font-semibold text-gray-700">Happening Now</div>
          {happeningNow.length === 0 ? (
            <div className="text-center text-gray-500">No podcast scheduled for today</div>
          ) : (
            <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {happeningNow.map((podcast, index) => (
                <div key={index} className="bg-[#002C84] text-white p-6 rounded-lg flex flex-col gap-4">
                  <div className="text-sm text-white font-semibold">{podcast.status}</div>
                  <div className="flex flex-col">
                    <span className="text-xl font-semibold">{podcast.title}</span>
                    <span className="text-sm">{podcast.description}</span>
                  </div>
                  <div className="text-sm">Hosted by: {podcast.host}</div>
                  {/* Conditionally render Link based on userRole */}
                  <Link href={userRole === 'host' ? `/podcast/PodcastHost` : `/podcast/PodcastAudience`} passHref>
                    <button className="bg-[#1167B1] text-white px-4 py-2 rounded-md mt-4 hover:bg-[#0E5290]">
                      Join Now
                    </button>
                  </Link>
                </div>
              ))}
            </div>
          )}
          <div className="border-t border-gray-300 mt-4"></div>
        </div>

        <div className="happening-soon flex flex-col gap-4">
          <div className="text-xl font-semibold text-gray-700">Happening Soon</div>
          {happeningSoon.length === 0 ? (
            <div className="text-center text-gray-500">No upcoming podcasts</div>
          ) : (
            <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {happeningSoon.map((podcast, index) => (
                <div key={index} className="bg-[#002C84] text-white p-6 rounded-lg flex flex-col gap-4">
                  <div className="text-sm text-white font-italic">{podcast.status}</div>
                  <div className="flex flex-col">
                    <span className="text-xl font-semibold">{podcast.title}</span>
                    <span className="text-sm">{podcast.description}</span>
                  </div>
                  <div className="text-sm">Hosted by: {podcast.host}</div>
                  <button className="bg-[#1167B1] text-white px-4 py-2 rounded-md mt-4 cursor-not-allowed opacity-50" disabled>
                    Join Soon
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

<>
  {/* Larger "Create Event" button */}
  <div className="fixed bottom-8 right-8 bg-[#08326A] text-white rounded-full p-5 shadow-2xl border-4 border-white hover:bg-[#0a3f85] transition cursor-pointer flex items-center justify-center w-24 h-24">
    <a href="/podcast/ApplyPodcast" aria-label="Create Event">
      <Image
        src="/ApplyPodcastIcon.svg"
        alt="Register for Podcast"
        width={120}
        height={120}
        className="object-cover rounded-full"
      />
    </a>
  </div>

  {/* New Smaller Floating Button (higher up and no intersection) */}
  <div className="fixed bottom-34 right-12 bg-[#08326A] text-white rounded-full p-4 shadow-2xl border-4 border-white hover:bg-[#0a3f85] transition cursor-pointer flex items-center justify-center w-16 h-16">
    <a href="/podcast/PodcastApproval" aria-label="Propose Event">
      <Image
        src="/ProposedPodcastIcon.svg"
        alt="Propose Podcast"
        width={80}
        height={80}
        className="object-cover rounded-full"
      />
    </a>
  </div>
</>
        <Navbar></Navbar>
    </div>
  );
};

export default PodcastSection;
