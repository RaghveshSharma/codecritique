import { Link } from 'react-router-dom';
import MainLayout from '../components/Layout/MainLayout';
import { useAuth } from '../context/AuthContext';

export default function Landing() {
  const { user } = useAuth();
  
  return (
    <MainLayout>
      <div className="flex flex-col flex-1 items-center justify-center text-center max-w-3xl mx-auto h-full">
        <h1 className="text-5xl font-extrabold text-zinc-50 tracking-tight mb-6">
          The ultimate <span className="text-purple-500">code vault</span> for students and developers.
        </h1>
        <p className="text-xl text-zinc-400 mb-10 leading-relaxed max-w-2xl">
          Organize your Data Structures, Algorithms, and project snippets in one place. Publish your best code to the community feed for peer review.
        </p>
        <div className="flex gap-4">
          <Link to={user ? "/dashboard" : "/login"} className="px-8 py-3.5 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-500 transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-1 text-lg">
            {user ? "Go to Dashboard" : "Get Started"}
          </Link>
          <Link to="/community" className="px-8 py-3.5 bg-zinc-900 text-zinc-300 font-bold rounded-xl border border-zinc-700 hover:bg-zinc-800 hover:text-zinc-100 hover:border-zinc-600 transition-all duration-300 shadow-sm hover:shadow-md hover:-translate-y-1 text-lg">
            Explore Community
          </Link>
        </div>
      </div>
    </MainLayout>
  );
}
