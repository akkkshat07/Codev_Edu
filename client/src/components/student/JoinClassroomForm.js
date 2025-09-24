import React, { useState } from 'react';
import { classroomAPI } from '../../services/api';
import toast from 'react-hot-toast';

const JoinClassroomForm = ({ onJoined }) => {
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!joinCode.trim()) {
      setError('Join code is required');
      return;
    }
    
    setError('');
    setLoading(true);
    
    try {
      const response = await classroomAPI.join(joinCode.trim());
      const classroom = response.data.data.classroom;
      
      toast.success(`Successfully joined ${classroom.name}!`);
      setJoinCode('');
      
      if (onJoined) {
        onJoined(classroom);
      }
    } catch (error) {
      console.error('Error joining classroom:', error);
      const message = error.response?.data?.message || 'Failed to join classroom';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <h2 className="text-xl font-semibold mb-4">Join a Classroom</h2>
      
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Class Code
          </label>
          <input
            type="text"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
            placeholder="Enter class code provided by your teacher"
            className={`w-full border rounded px-3 py-2 ${error ? 'border-red-500' : ''}`}
            disabled={loading}
          />
          {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
          <p className="mt-1 text-xs text-gray-500">
            Ask your teacher for the class code
          </p>
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition duration-200"
        >
          {loading ? 'Joining...' : 'Join Classroom'}
        </button>
      </form>
    </div>
  );
};

export default JoinClassroomForm;