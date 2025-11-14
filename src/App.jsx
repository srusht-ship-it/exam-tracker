import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle2, Circle, Clock, BookOpen, Code, Brain, LogOut, Bell } from 'lucide-react';

const ExamPrepTracker = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [currentUser, setCurrentUser] = useState('');
  const [selectedDate, setSelectedDate] = useState('2024-11-14');
  const [progressData, setProgressData] = useState({});
  const [notes, setNotes] = useState({});
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');

  // Load data from storage on mount
  useEffect(() => {
    loadUserData();
  }, [currentUser]);

  const loadUserData = async () => {
    if (!currentUser) return;
    
    try {
      const progressResult = await window.storage.get(`progress_${currentUser}`);
      const notesResult = await window.storage.get(`notes_${currentUser}`);
      
      if (progressResult?.value) {
        setProgressData(JSON.parse(progressResult.value));
      }
      if (notesResult?.value) {
        setNotes(JSON.parse(notesResult.value));
      }
    } catch (error) {
      console.log('No existing data found, starting fresh');
    }
  };

  const saveProgressData = async (data) => {
    try {
      await window.storage.set(`progress_${currentUser}`, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving progress:', error);
    }
  };

  const saveNotesData = async (data) => {
    try {
      await window.storage.set(`notes_${currentUser}`, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving notes:', error);
    }
  };

  const handleLogin = async () => {
    if (username.trim() && password.trim()) {
      try {
        const userResult = await window.storage.get(`user_${username}`);
        
        if (userResult?.value) {
          const userData = JSON.parse(userResult.value);
          if (userData.password === password) {
            setCurrentUser(username);
            setIsLoggedIn(true);
            showNotif('Login successful! 🎉');
          } else {
            showNotif('Invalid password ❌');
          }
        } else {
          // New user registration
          await window.storage.set(`user_${username}`, JSON.stringify({ password }));
          setCurrentUser(username);
          setIsLoggedIn(true);
          showNotif('Account created! Welcome! 👋');
        }
      } catch (error) {
        console.error('Login error:', error);
        showNotif('Login error occurred');
      }
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser('');
    setUsername('');
    setPassword('');
    setProgressData({});
    setNotes({});
    showNotif('Logged out successfully');
  };

  const showNotif = (message) => {
    setNotificationMessage(message);
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3000);
  };

  const schedule = {
    '10:00-12:00': { title: 'OS Theory Session', icon: BookOpen, color: 'bg-blue-500' },
    '12:00-13:00': { title: 'SP Compiler Basics', icon: Code, color: 'bg-purple-500' },
    '14:00-16:00': { title: 'SP Coding & Tables', icon: Code, color: 'bg-purple-600' },
    '16:30-18:00': { title: 'OS Revision & Numericals', icon: BookOpen, color: 'bg-blue-600' },
    '19:00-20:30': { title: 'MCQs (OS + SP)', icon: Brain, color: 'bg-green-500' },
    '21:00-22:30': { title: 'Revision & Notes', icon: BookOpen, color: 'bg-orange-500' }
  };

  const dates = [];
  for (let i = 14; i <= 25; i++) {
    dates.push(`2024-11-${i}`);
  }

  const toggleTask = (date, timeSlot) => {
    const newData = { ...progressData };
    if (!newData[date]) newData[date] = {};
    newData[date][timeSlot] = !newData[date][timeSlot];
    setProgressData(newData);
    saveProgressData(newData);
    
    if (newData[date][timeSlot]) {
      showNotif('Task completed! ✅');
    }
  };

  const updateNotes = (date, value) => {
    const newNotes = { ...notes, [date]: value };
    setNotes(newNotes);
    saveNotesData(newNotes);
  };

  const getDateProgress = (date) => {
    const tasks = progressData[date] || {};
    const completed = Object.values(tasks).filter(Boolean).length;
    const total = Object.keys(schedule).length;
    return { completed, total, percentage: Math.round((completed / total) * 100) };
  };

  const getTotalProgress = () => {
    let totalCompleted = 0;
    let totalTasks = 0;
    dates.forEach(date => {
      const { completed, total } = getDateProgress(date);
      totalCompleted += completed;
      totalTasks += total;
    });
    return Math.round((totalCompleted / totalTasks) * 100);
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <BookOpen className="text-white" size={32} />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Exam Prep Tracker</h1>
            <p className="text-gray-600">OS & SP | Nov 14-25, 2024</p>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter username"
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter password"
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              />
            </div>
            
            <button
              onClick={handleLogin}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-purple-700 transition-all shadow-lg"
            >
              Login / Register
            </button>
            
            <p className="text-xs text-gray-500 text-center mt-4">
              New user? Just enter username & password to register!
            </p>
          </div>
        </div>
      </div>
    );
  }

  const currentProgress = getDateProgress(selectedDate);
  const totalProgress = getTotalProgress();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4">
      {showNotification && (
        <div className="fixed top-4 right-4 bg-white border-l-4 border-green-500 rounded-lg shadow-lg p-4 z-50 animate-slide-in">
          <div className="flex items-center gap-2">
            <Bell className="text-green-500" size={20} />
            <span className="font-medium text-gray-800">{notificationMessage}</span>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 w-12 h-12 rounded-full flex items-center justify-center">
                <BookOpen className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">OS & SP Exam Prep</h1>
                <p className="text-sm text-gray-600">Welcome, {currentUser}!</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
          
          {/* Overall Progress */}
          <div className="bg-gradient-to-r from-blue-100 to-purple-100 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-gray-700">Overall Progress</span>
              <span className="text-2xl font-bold text-blue-600">{totalProgress}%</span>
            </div>
            <div className="w-full bg-white rounded-full h-3">
              <div
                className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${totalProgress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Date Selector */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Calendar size={20} className="text-blue-500" />
            Select Date
          </h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
            {dates.map(date => {
              const dayProgress = getDateProgress(date);
              const day = date.split('-')[2];
              const isSelected = date === selectedDate;
              const isExamDay = day === '24' || day === '25';
              
              return (
                <button
                  key={date}
                  onClick={() => setSelectedDate(date)}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50 shadow-md'
                      : 'border-gray-200 hover:border-blue-300'
                  } ${isExamDay ? 'bg-red-50 border-red-300' : ''}`}
                >
                  <div className="text-center">
                    <div className={`text-sm font-semibold ${isExamDay ? 'text-red-600' : 'text-gray-600'}`}>
                      Nov {day}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {dayProgress.completed}/{dayProgress.total}
                    </div>
                    {isExamDay && (
                      <div className="text-xs font-bold text-red-600 mt-1">EXAM</div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Daily Schedule */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
              <Clock size={20} className="text-blue-500" />
              Daily Schedule - Nov {selectedDate.split('-')[2]}
            </h2>
            <div className="text-sm text-gray-600">
              {currentProgress.completed}/{currentProgress.total} completed
            </div>
          </div>

          <div className="space-y-3">
            {Object.entries(schedule).map(([time, { title, icon: Icon, color }]) => {
              const isCompleted = progressData[selectedDate]?.[time];
              
              return (
                <div
                  key={time}
                  className={`flex items-center gap-4 p-4 rounded-lg border-2 transition-all cursor-pointer ${
                    isCompleted
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                  }`}
                  onClick={() => toggleTask(selectedDate, time)}
                >
                  <div className={`${color} w-12 h-12 rounded-full flex items-center justify-center`}>
                    <Icon className="text-white" size={20} />
                  </div>
                  
                  <div className="flex-1">
                    <div className="font-semibold text-gray-800">{title}</div>
                    <div className="text-sm text-gray-600">{time}</div>
                  </div>
                  
                  <div>
                    {isCompleted ? (
                      <CheckCircle2 className="text-green-500" size={28} />
                    ) : (
                      <Circle className="text-gray-300" size={28} />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Progress Bar */}
          <div className="mt-6 bg-gray-100 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-gray-700">Today's Progress</span>
              <span className="text-xl font-bold text-blue-600">{currentProgress.percentage}%</span>
            </div>
            <div className="w-full bg-white rounded-full h-2">
              <div
                className="bg-gradient-to-r from-green-400 to-blue-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${currentProgress.percentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Notes Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Brain size={20} className="text-purple-500" />
            Daily Notes & Reflections
          </h2>
          <textarea
            value={notes[selectedDate] || ''}
            onChange={(e) => updateNotes(selectedDate, e.target.value)}
            className="w-full h-32 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
            placeholder="Write your notes, doubts, or reflections for today..."
          />
        </div>

        {/* Study Tips */}
        <div className="mt-6 bg-gradient-to-r from-orange-100 to-pink-100 rounded-2xl shadow-lg p-6">
          <h3 className="font-semibold text-gray-800 mb-3">💡 Study Tips for PCOD-Friendly Energy</h3>
          <ul className="space-y-2 text-sm text-gray-700">
            <li>✓ Take 5-min walks during breaks</li>
            <li>✓ Stay hydrated - keep water nearby</li>
            <li>✓ Don't skip meals - especially protein-rich snacks</li>
            <li>✓ If tired, do lighter revision instead of skipping</li>
            <li>✓ Sleep is important - don't compromise after 12:30 AM</li>
          </ul>
        </div>
      </div>

      <style jsx>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ExamPrepTracker;