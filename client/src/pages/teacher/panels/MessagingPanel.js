import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { useSocket } from '../../../contexts/SocketContext';
import { getStudentsByTeacher, getClassrooms, getMessages } from '../../../services/api';
import toast from 'react-hot-toast';

const MessagingPanel = () => {
  const { user: currentUser } = useAuth();
  const { sendPrivateMessage, markMessageAsRead, addEventListener, removeEventListener } = useSocket();
  const [students, setStudents] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [selectedClassroom, setSelectedClassroom] = useState('all');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [messageLoading, setMessageLoading] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch classrooms
        const classroomsResponse = await getClassrooms(currentUser.id);
        setClassrooms(classroomsResponse.data || []);

        // Fetch all students
        const studentsResponse = await getStudentsByTeacher(currentUser.id);
        setStudents(studentsResponse.data || []);
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Failed to load data');
        setLoading(false);
      }
    };

    fetchData();
  }, [currentUser.id]);

  useEffect(() => {
    if (selectedStudent) {
      fetchMessages();
    }
  }, [selectedStudent]);

  // Setup socket event listeners for real-time messaging
  useEffect(() => {
    const handleNewMessage = (data) => {
      // Only update messages if we're currently viewing the conversation with this sender
      if (selectedStudent && data.from.id === selectedStudent.id) {
        setMessages(prevMessages => [...prevMessages, {
          id: data.id,
          senderId: data.from.id,
          content: data.content,
          timestamp: data.timestamp,
          read: false
        }]);
        
        // Mark the message as read automatically
        markMessageAsRead(data.id);
      }
    };
    
    const handleMessageSent = (data) => {
      // Add the sent message to our messages list
      if (selectedStudent && data.to === selectedStudent.id) {
        setMessages(prevMessages => [...prevMessages, {
          id: data.id,
          senderId: currentUser.id,
          content: data.content,
          timestamp: data.timestamp,
          read: false
        }]);
      }
    };
    
    // Register event listeners
    addEventListener('new-message', handleNewMessage);
    addEventListener('message-sent', handleMessageSent);
    
    // Clean up event listeners on unmount
    return () => {
      removeEventListener('new-message', handleNewMessage);
      removeEventListener('message-sent', handleMessageSent);
    };
  }, [addEventListener, removeEventListener, selectedStudent, currentUser.id, markMessageAsRead]);

  const fetchMessages = async () => {
    if (!selectedStudent) return;
    
    try {
      setMessageLoading(true);
      const response = await getMessages(currentUser.id, selectedStudent.id);
      setMessages(response.data || []);
      setMessageLoading(false);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast.error('Failed to load messages');
      setMessageLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || !selectedStudent) return;

    try {
      setSendingMessage(true);
      
      // Use Socket.IO for real-time messaging
      sendPrivateMessage(selectedStudent.id, message);
      
      // Clear message field
      setMessage('');
      setSendingMessage(false);
      
      // No need to refresh messages as the socket event listener will update them
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
      setSendingMessage(false);
    }
  };

  const filteredStudents = students.filter(student => {
    // Filter by classroom if a specific classroom is selected
    if (selectedClassroom !== 'all' && student.classroomId !== selectedClassroom) {
      return false;
    }
    
    // Filter by search query
    if (searchQuery && 
        !student.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !student.email.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    
    return true;
  });

  // For demonstration, generate mock messages if API doesn't return any
  const mockMessages = [
    { id: 1, senderId: currentUser.id, content: 'Hi, how is your project coming along?', timestamp: '2023-05-15T14:30:00Z' },
    { id: 2, senderId: selectedStudent?.id, content: 'It\'s going well! I\'ve completed the first part.', timestamp: '2023-05-15T14:35:00Z' },
    { id: 3, senderId: currentUser.id, content: 'Great! Let me know if you need any help with the next section.', timestamp: '2023-05-15T14:40:00Z' },
    { id: 4, senderId: selectedStudent?.id, content: 'I might need some guidance on the database part. When would you be available?', timestamp: '2023-05-15T14:45:00Z' },
    { id: 5, senderId: currentUser.id, content: 'I can help you tomorrow during office hours. Does 2pm work?', timestamp: '2023-05-15T14:50:00Z' },
    { id: 6, senderId: selectedStudent?.id, content: 'Yes, that works perfectly. Thank you!', timestamp: '2023-05-15T14:55:00Z' },
  ];

  // Use mock messages if the API returns an empty array
  const displayMessages = messages.length > 0 ? messages : (selectedStudent ? mockMessages : []);

  // Format timestamp to readable format
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ' + 
           date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <div className="h-full flex flex-col">
      <h2 className="text-2xl font-bold mb-4">Messaging</h2>
      
      <div className="flex flex-1 overflow-hidden border rounded-lg shadow-sm dark:border-gray-700">
        {/* Left Panel - Student List */}
        <div className="w-1/3 border-r dark:border-gray-700 flex flex-col">
          <div className="p-3 border-b dark:border-gray-700">
            {/* Filter controls */}
            <div className="mb-2">
              <select
                className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                value={selectedClassroom}
                onChange={(e) => setSelectedClassroom(e.target.value)}
              >
                <option value="all">All Classrooms</option>
                {classrooms.map(classroom => (
                  <option key={classroom.id} value={classroom.id}>
                    {classroom.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <input
                type="text"
                placeholder="Search students..."
                className="w-full p-2 border rounded dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          
          {/* Student list */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <span className="animate-pulse">Loading students...</span>
              </div>
            ) : (
              <>
                {filteredStudents.length === 0 ? (
                  <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                    No students found
                  </div>
                ) : (
                  filteredStudents.map(student => (
                    <div
                      key={student.id}
                      className={`p-3 border-b dark:border-gray-700 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center ${
                        selectedStudent && selectedStudent.id === student.id 
                          ? 'bg-blue-100 dark:bg-blue-900' 
                          : ''
                      }`}
                      onClick={() => setSelectedStudent(student)}
                    >
                      <div className="w-10 h-10 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center mr-3">
                        {student.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold">{student.name}</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {student.email}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </>
            )}
          </div>
        </div>
        
        {/* Right Panel - Messages */}
        <div className="w-2/3 flex flex-col">
          {selectedStudent ? (
            <>
              {/* Message header */}
              <div className="p-3 border-b dark:border-gray-700 flex items-center">
                <div className="w-10 h-10 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center mr-3">
                  {selectedStudent.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="font-semibold">{selectedStudent.name}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {selectedStudent.email}
                  </div>
                </div>
              </div>
              
              {/* Message history */}
              <div className="flex-1 p-4 overflow-y-auto bg-gray-50 dark:bg-gray-800">
                {messageLoading ? (
                  <div className="flex items-center justify-center h-full">
                    <span className="animate-pulse">Loading messages...</span>
                  </div>
                ) : (
                  <>
                    {displayMessages.map(msg => (
                      <div
                        key={msg.id}
                        className={`mb-4 max-w-[70%] ${
                          msg.senderId === currentUser.id
                            ? 'ml-auto'
                            : 'mr-auto'
                        }`}
                      >
                        <div
                          className={`p-3 rounded-lg ${
                            msg.senderId === currentUser.id
                              ? 'bg-blue-500 text-white'
                              : 'bg-gray-200 dark:bg-gray-700 dark:text-white'
                          }`}
                        >
                          {msg.content}
                        </div>
                        <div
                          className={`text-xs text-gray-500 dark:text-gray-400 mt-1 ${
                            msg.senderId === currentUser.id ? 'text-right' : ''
                          }`}
                        >
                          {formatTime(msg.timestamp)}
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
              
              {/* Message input */}
              <div className="p-3 border-t dark:border-gray-700">
                <form onSubmit={handleSendMessage} className="flex">
                  <input
                    type="text"
                    placeholder="Type a message..."
                    className="flex-1 p-2 border rounded-l dark:bg-gray-800 dark:border-gray-700 dark:text-white focus:outline-none"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    disabled={sendingMessage}
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-500 text-white rounded-r hover:bg-blue-600 focus:outline-none disabled:bg-blue-300 dark:disabled:bg-blue-800"
                    disabled={!message.trim() || sendingMessage}
                  >
                    {sendingMessage ? (
                      <span className="inline-block animate-pulse">Sending...</span>
                    ) : (
                      'Send'
                    )}
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
              Select a student to start messaging
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessagingPanel;