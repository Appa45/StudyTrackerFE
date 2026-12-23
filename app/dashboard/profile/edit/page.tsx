"use client";

import WorkspaceBanner from "@/components/dashboard/WorkspaceBanner";

import ProfileLoader from "../../../../components/profile/ProfileLoader";
import UpdateProfileForm from "../../../../components/profile/UpdateProfileForm";

export default function EditProfilePage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 text-[#0d123d]">

      <WorkspaceBanner
        title="Update Profile"
        description="Update your personal information and learning preferences."
      />

      <ProfileLoader>
        {user => (
          <UpdateProfileForm
            user={{
              ...user,
              preferredDifficulty: user.preferences?.preferredDifficulty ?? user.preferredDifficulty,
              dailyStudyGoal: user.preferences?.dailyGoal ?? user.dailyStudyGoal,
            }}
          />
        )}
      </ProfileLoader>

    </div>
  );
}