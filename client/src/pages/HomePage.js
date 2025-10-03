import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import '../styles/homepage.css';
import PublicHeader from '../components/common/PublicHeader';
import { 
  Code, 
  Users, 
  BookOpen, 
  Trophy, 
  ArrowRight, 
  CheckCircle, 
  Star,
  Zap,
  Shield,
  Globe,
  PlayCircle,
  TrendingUp,
  Award,
  MessageSquare
} from 'lucide-react';

const HomePage = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { theme } = useTheme();

  // If user is logged in, redirect to dashboard
  React.useEffect(() => {
    if (currentUser) {
      navigate('/dashboard');
    }
  }, [currentUser, navigate]);

  const features = [
    {
      icon: <Code className="w-8 h-8" />,
      title: "Interactive Coding Environment",
      description: "Write, run, and debug code in real-time with our advanced Monaco editor supporting multiple programming languages."
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Collaborative Learning",
      description: "Create virtual classrooms where students and teachers can interact, share code, and work together on assignments."
    },
    {
      icon: <BookOpen className="w-8 h-8" />,
      title: "Assignment Management",
      description: "Create, distribute, and grade coding assignments with automated testing and real-time progress tracking."
    },
    {
      icon: <Trophy className="w-8 h-8" />,
      title: "Progress Tracking",
      description: "Monitor student progress with detailed analytics, submission history, and performance insights."
    },
    {
      icon: <MessageSquare className="w-8 h-8" />,
      title: "Real-time Communication",
      description: "Instant messaging and feedback system between teachers and students during coding sessions."
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Secure & Reliable",
      description: "Enterprise-grade security with role-based access control and data protection for educational environments."
    }
  ];

  const benefits = [
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Instant Setup",
      text: "Get started in minutes with no complex installations"
    },
    {
      icon: <Globe className="w-6 h-6" />,
      title: "Access Anywhere",
      text: "Learn from anywhere with our cloud-based platform"
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: "Track Progress",
      text: "Monitor learning progress with detailed analytics"
    },
    {
      icon: <Award className="w-6 h-6" />,
      title: "Gamification",
      text: "Engage students with scoring and achievement systems"
    }
  ];



  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
      <PublicHeader />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 min-h-screen flex items-center">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900 via-pink-800 to-indigo-900"></div>
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-purple-500/20 to-pink-500/30 animate-pulse"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-6xl md:text-8xl font-black text-white mb-8 leading-tight animate-fade-in-up">
              <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent animate-pulse-glow">
                Code
              </span>
              <span className="text-white"> the </span>
              <br />
              <span className="bg-gradient-to-r from-cyan-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
                Future
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-purple-100 mb-12 max-w-4xl mx-auto animate-fade-in-up animate-delay-200 font-light">
              The next-generation collaborative coding platform. 
              <br className="hidden md:block" />
              Create jaw-dropping code experiences in minutes — no limits.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center animate-fade-in-up animate-delay-400">
              <button
                onClick={() => navigate('/register')}
                className="bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 text-white px-10 py-5 rounded-2xl font-bold text-lg hover:shadow-2xl hover:shadow-purple-500/50 transition-all duration-300 transform hover:scale-105 flex items-center backdrop-blur-sm border border-purple-400/30"
              >
                Start Creating
                <ArrowRight className="ml-3 w-6 h-6" />
              </button>
              <button
                onClick={() => navigate('/login')}
                className="border-2 border-purple-400 text-purple-200 bg-purple-900/30 backdrop-blur-sm px-10 py-5 rounded-2xl font-bold text-lg hover:bg-purple-500 hover:text-white transition-all duration-300 flex items-center"
              >
                <PlayCircle className="mr-3 w-6 h-6" />
                Sign In
              </button>
            </div>
          </div>

          {/* Hero Animation Elements */}
          <div className="absolute top-20 left-10 animate-float">
            <div className="w-16 h-16 bg-yellow-400 rounded-full opacity-20"></div>
          </div>
          <div className="absolute top-40 right-20 animate-bounce-slow animate-delay-300">
            <div className="w-12 h-12 bg-pink-400 rounded-full opacity-30"></div>
          </div>
          <div className="absolute bottom-20 left-1/4 animate-float animate-delay-600">
            <div className="w-8 h-8 bg-green-400 rounded-full opacity-25"></div>
          </div>
          <div className="absolute top-32 right-1/4 animate-pulse">
            <Code className="w-8 h-8 text-white opacity-20" />
          </div>
          <div className="absolute bottom-32 right-10 animate-bounce-slow animate-delay-500">
            <BookOpen className="w-6 h-6 text-white opacity-25" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-32 bg-black relative">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 to-transparent"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-5xl md:text-6xl font-black mb-6 bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Unlock Next-Level Coding
            </h2>
            <p className="text-xl md:text-2xl text-purple-200 max-w-4xl mx-auto font-light">
              Powerful tools that make coding education feel like magic.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group p-8 rounded-3xl bg-gradient-to-br from-purple-900/50 to-pink-900/30 backdrop-blur-xl border border-purple-500/20 hover:border-pink-400/50 shadow-xl hover:shadow-2xl hover:shadow-purple-500/25 transition-all duration-500 transform hover:-translate-y-3 animate-fade-in-up"
                style={{
                  animationDelay: `${index * 0.1}s`,
                  animationFillMode: 'both'
                }}
              >
                <div className="text-transparent bg-gradient-to-r from-pink-400 to-cyan-400 bg-clip-text mb-6 group-hover:scale-110 transition-transform duration-300" style={{animationDelay: `${index * 0.2}s`}}>
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-pink-500/20 to-cyan-500/20 flex items-center justify-center border border-pink-400/30">
                    {React.cloneElement(feature.icon, { className: "w-8 h-8 text-pink-400" })}
                  </div>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-white group-hover:text-pink-200 transition-colors">{feature.title}</h3>
                <p className="text-purple-200 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-32 bg-gradient-to-b from-black via-purple-950 to-black relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-5xl md:text-6xl font-black mb-6 bg-gradient-to-r from-cyan-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
              Pure Magic
            </h2>
            <p className="text-xl md:text-2xl text-purple-200 font-light">
              Experience coding education like never before
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => (
              <div key={index} className="text-center group">
                <div className="relative mx-auto mb-6">
                  <div className="w-20 h-20 rounded-3xl bg-gradient-to-r from-pink-500/20 to-cyan-500/20 backdrop-blur-xl border border-pink-400/30 flex items-center justify-center mx-auto group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                    {React.cloneElement(benefit.icon, { className: "w-8 h-8 text-pink-400" })}
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-cyan-500 rounded-3xl opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-300"></div>
                </div>
                <h3 className="text-xl font-bold mb-3 text-white group-hover:text-pink-200 transition-colors">{benefit.title}</h3>
                <p className="text-purple-300 leading-relaxed">
                  {benefit.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>



      {/* CTA Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-900 via-pink-900 to-indigo-900"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-pink-500/10 to-transparent"></div>
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500"></div>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500"></div>
        </div>
        <div className="relative max-w-6xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-5xl md:text-7xl font-black text-white mb-8 leading-tight">
            Ready to Create
            <br />
            <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Magic?
            </span>
          </h2>
          <p className="text-xl md:text-2xl text-purple-200 mb-12 max-w-4xl mx-auto font-light leading-relaxed">
            Join the revolution. Build jaw-dropping coding experiences 
            <br className="hidden md:block" />
            that push the boundaries of what's possible.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <button
              onClick={() => navigate('/register')}
              className="bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 text-white px-12 py-6 rounded-2xl font-bold text-xl hover:shadow-2xl hover:shadow-purple-500/50 transition-all duration-300 transform hover:scale-105 backdrop-blur-sm border border-purple-400/30"
            >
              Start Creating Magic
            </button>
            <button
              onClick={() => navigate('/login')}
              className="border-2 border-purple-400 text-purple-200 bg-purple-900/50 backdrop-blur-sm px-12 py-6 rounded-2xl font-bold text-xl hover:bg-purple-500 hover:text-white hover:border-pink-400 transition-all duration-300"
            >
              Sign In to Continue
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black border-t border-purple-500/20 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/10 to-transparent"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <h3 className="text-3xl font-black bg-gradient-to-r from-pink-400 to-cyan-400 bg-clip-text text-transparent mb-6">
                Codev_EDU
              </h3>
              <p className="text-purple-200 mb-6 max-w-md leading-relaxed">
                Empowering the next generation of programmers through magical, 
                interactive coding experiences that push creative boundaries.
              </p>
            </div>
            
            <div>
              <h4 className="font-bold mb-6 text-white text-lg">Platform</h4>
              <ul className="space-y-3 text-purple-300">
                <li><button onClick={() => navigate('/register')} className="hover:text-pink-400 transition-colors font-medium">Get Started</button></li>
                <li><button onClick={() => navigate('/login')} className="hover:text-pink-400 transition-colors font-medium">Sign In</button></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold mb-6 text-white text-lg">Resources</h4>
              <ul className="space-y-3 text-purple-300">
                <li><a href="#" className="hover:text-pink-400 transition-colors font-medium">Help Center</a></li>
                <li><a href="#" className="hover:text-pink-400 transition-colors font-medium">Documentation</a></li>
                <li><a href="#" className="hover:text-pink-400 transition-colors font-medium">Community</a></li>
              </ul>
            </div>
          </div>
          
          <div className="mt-12 pt-8 border-t border-purple-500/20 text-center">
            <p className="text-purple-400 font-medium">&copy; 2025 Codev_EDU. All rights reserved. Creating magic through code.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;