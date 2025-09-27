import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Search, ChevronDown, AlertCircle, Activity } from 'lucide-react';

const StudentSelector = ({ students, activeSessions, onStudentSelect, classroomId }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredStudents, setFilteredStudents] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Filter students based on search query
    if (searchQuery.trim() === '') {
      setFilteredStudents(students);
    } else {
      const query = searchQuery.toLowerCase();
      setFilteredStudents(
        students.filter(student => 
          student.name.toLowerCase().includes(query)
        )
      );
    }
  }, [searchQuery, students]);

  const getActivityStatus = (studentId) => {
    const session = activeSessions[studentId];
    if (!session) return 'inactive';
    
    // Check last activity timestamp
    const lastActivity = new Date(session.lastActivity);
    const now = new Date();
    const diffMinutes = (now - lastActivity) / (1000 * 60);
    
    if (diffMinutes < 2) return 'active';
    if (diffMinutes < 5) return 'idle';
    return 'inactive';
  };

  const getActivityStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'idle': return 'bg-yellow-500';
      case 'inactive': return 'bg-gray-400';
      default: return 'bg-gray-400';
    }
  };

  const handleStudentClick = (student) => {
    const session = activeSessions[student._id];
    if (session) {
      // Navigate to individual student observation view
      navigate(`/session/${session.sessionId}/observe`);
    } else if (onStudentSelect) {
      onStudentSelect(student);
    }
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        className="flex items-center justify-between w-full px-3 py-2 border rounded-md bg-white shadow-sm hover:bg-gray-50"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center">
          <User size={16} className="mr-2 text-gray-500" />
          <span>Select Student</span>
        </div>
        <ChevronDown size={16} className={`transform transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg max-h-96 overflow-hidden flex flex-col">
          <div className="p-2 border-b sticky top-0 bg-white">
            <div className="relative">
              <input
                type="text"
                placeholder="Search students..."
                className="w-full p-2 pl-8 border rounded-md text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search size={16} className="absolute left-2 top-2.5 text-gray-400" />
            </div>
          </div>
          
          <div className="overflow-auto">
            {filteredStudents.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                {searchQuery ? 'No students found' : 'No students in this class'}
              </div>
            ) : (
              filteredStudents.map(student => {
                const status = getActivityStatus(student._id);
                const session = activeSessions[student._id];
                const hasStruggleIndicator = session?.strugglingIndicators?.isStruggling;
                
                return (
                  <button
                    key={student._id}
                    className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center justify-between border-b last:border-b-0"
                    onClick={() => handleStudentClick(student)}
                  >
                    <div className="flex items-center">
                      <div className={`w-2 h-2 rounded-full mr-2 ${getActivityStatusColor(status)}`} />
                      <span>{student.name}</span>
                    </div>
                    <div className="flex items-center">
                      {hasStruggleIndicator && (
                        <AlertCircle size={16} className="text-yellow-500 mr-1" title="Student may be struggling" />
                      )}
                      {status === 'active' ? (
                        <Activity size={16} className="text-green-500" title="Currently active" />
                      ) : status === 'idle' ? (
                        <Activity size={16} className="text-yellow-500" title="Recently active" />
                      ) : (
                        <Activity size={16} className="text-gray-300" title="Inactive" />
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentSelector;