import { Outlet } from 'react-router-dom';
import { CandidateHeader } from './CandidateHeader';

export const CandidateLayout = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <CandidateHeader />
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
};

