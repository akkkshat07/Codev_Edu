import React, { useState } from 'react';
import { classroomAPI } from '../../services/api';
import toast from 'react-hot-toast';

const CreateClassroomForm = ({ onCreated }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [nameError, setNameError] = useState('');

  const validateName = (value) => {
    if (!value.trim()) {
      return 'Classroom name is required';
    }
    if (value.trim().length < 3) {
      return 'Classroom name must be at least 3 characters long';
    }
    return '';
  };
  
  const handleNameChange = (e) => {
    const value = e.target.value;
    setName(value);
    setNameError(validateName(value));
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const error = validateName(name);
    if (error) {
      setNameError(error);
      toast.error(error);
      return;
    }
    
    setLoading(true);
    
    try {
      const response = await classroomAPI.create({ name, description });
      toast.success('Classroom created successfully!');
      
      // Reset form
      setName('');
      setDescription('');
      
      // Call the callback with the new classroom data
      if (onCreated) {
        onCreated(response.data.data.classroom);
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create classroom';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <h2 className="text-xl font-semibold mb-4">Create New Classroom</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Classroom Name* <span className="text-xs text-gray-500">(3-100 characters)</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={handleNameChange}
            onBlur={() => setNameError(validateName(name))}
            placeholder="Enter classroom name"
            className={`w-full border rounded px-3 py-2 ${nameError ? 'border-red-500' : ''}`}
            maxLength={100}
            required
          />
          {nameError && <p className="text-red-500 text-xs mt-1">{nameError}</p>}
          <p className="text-xs text-gray-500 mt-1 text-right">
            {name.length}/100 characters
          </p>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description <span className="text-xs text-gray-500">(optional, max 500 characters)</span>
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the classroom (optional)"
            className="w-full border rounded px-3 py-2 min-h-[100px]"
            maxLength={500}
          />
          <p className="text-xs text-gray-500 mt-1 text-right">
            {description.length}/500 characters
          </p>
        </div>
        
        <button
          type="submit"
          disabled={loading || nameError}
          className={`${
            loading || nameError 
              ? 'bg-blue-400 cursor-not-allowed' 
              : 'bg-blue-600 hover:bg-blue-700'
          } text-white font-medium py-2 px-4 rounded-md w-full transition duration-200`}
        >
          {loading ? 'Creating...' : 'Create Classroom'}
        </button>
      </form>
    </div>
  );
};

export default CreateClassroomForm;