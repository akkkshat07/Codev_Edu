import React, { useState, useEffect } from 'react';
import { classroomAPI } from '../../../services/api';
import toast from 'react-hot-toast';

const ConfigurationPanel = ({ classrooms, selectedClassroom, onClassroomChange }) => {
  const [loading, setLoading] = useState(false);
  const [classroom, setClassroom] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    inviteCode: '',
    settings: {
      allowStudentsToJoin: true,
      automaticGrading: true,
      showScoresToStudents: true,
      allowResubmissions: true,
      notifyOnSubmission: true,
      themeColor: '#3B82F6' // Default blue
    }
  });
  const [activeSection, setActiveSection] = useState('general'); // general, permissions, notifications, theme

  useEffect(() => {
    if (!selectedClassroom) return;

    const fetchClassroomDetails = async () => {
      try {
        setLoading(true);
        const response = await classroomAPI.get(selectedClassroom._id);
        const fetchedClassroom = response.data.data.classroom;
        setClassroom(fetchedClassroom);
        
        // Set form data with classroom values
        // Note: In a real app, these settings would come from the backend
        // Here we're using the classroom data we have and adding mock settings
        setFormData({
          name: fetchedClassroom.name || '',
          description: fetchedClassroom.description || '',
          inviteCode: fetchedClassroom.inviteCode || '',
          settings: fetchedClassroom.settings || {
            allowStudentsToJoin: true,
            automaticGrading: true,
            showScoresToStudents: true,
            allowResubmissions: true,
            notifyOnSubmission: true,
            themeColor: '#3B82F6'
          }
        });
      } catch (error) {
        console.error('Error fetching classroom details:', error);
        toast.error('Failed to load classroom details');
      } finally {
        setLoading(false);
      }
    };

    fetchClassroomDetails();
  }, [selectedClassroom]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.includes('settings.')) {
      const settingName = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        settings: {
          ...prev.settings,
          [settingName]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!classroom) return;
    
    try {
      setLoading(true);
      
      // In a real app, update the classroom with all settings
      // For now, we'll just update the basic classroom info
      await classroomAPI.update(classroom._id, {
        name: formData.name,
        description: formData.description
      });
      
      toast.success('Classroom settings updated successfully');
      
      // Refresh the classroom in the parent component
      if (onClassroomChange) {
        const updatedClassroom = {
          ...selectedClassroom,
          name: formData.name,
          description: formData.description
        };
        onClassroomChange(updatedClassroom);
      }
    } catch (error) {
      console.error('Error updating classroom settings:', error);
      toast.error('Failed to update classroom settings');
    } finally {
      setLoading(false);
    }
  };

  const regenerateInviteCode = async () => {
    if (!classroom) return;
    
    try {
      setLoading(true);
      
      // In a real app, call an API endpoint to regenerate the invite code
      // For now, we'll just simulate it with a random code
      const newInviteCode = Math.random().toString(36).substring(2, 10).toUpperCase();
      
      await classroomAPI.update(classroom._id, {
        inviteCode: newInviteCode
      });
      
      setFormData(prev => ({
        ...prev,
        inviteCode: newInviteCode
      }));
      
      toast.success('Invite code regenerated successfully');
    } catch (error) {
      console.error('Error regenerating invite code:', error);
      toast.error('Failed to regenerate invite code');
    } finally {
      setLoading(false);
    }
  };

  if (!selectedClassroom) {
    return (
      <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-8 text-center">
        <p className="text-lg text-gray-500 dark:text-gray-400">Please select a classroom to configure</p>
        
        <div className="mt-6 flex flex-wrap gap-3 justify-center">
          {classrooms.map(classroom => (
            <button
              key={classroom._id}
              onClick={() => onClassroomChange(classroom)}
              className="px-4 py-2 text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md text-gray-800 dark:text-gray-200"
            >
              {classroom.name}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Panel Header */}
      <div>
        <h2 className="text-2xl font-semibold">Classroom Configuration</h2>
        <p className="text-gray-600 dark:text-gray-400">{selectedClassroom.name}</p>
      </div>

      {/* Classroom Selector */}
      <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-4">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Select Classroom
        </label>
        <div className="flex flex-wrap gap-2">
          {classrooms.map(classroom => (
            <button
              key={classroom._id}
              onClick={() => onClassroomChange(classroom)}
              className={`px-4 py-2 text-sm rounded-md transition ${
                selectedClassroom?._id === classroom._id
                  ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200 font-medium'
                  : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200'
              }`}
            >
              {classroom.name}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center p-8 bg-white dark:bg-gray-800 shadow-md rounded-lg">
          <p className="text-gray-500 dark:text-gray-400">Loading classroom configuration...</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
          <div className="p-4 border-b bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
            <h3 className="font-semibold">Settings</h3>
          </div>
          <div className="flex flex-col md:flex-row">
            {/* Settings Navigation */}
            <div className="w-full md:w-64 border-r border-gray-200 dark:border-gray-700">
              <nav className="p-4">
                <ul className="space-y-1">
                  <li>
                    <button
                      className={`w-full text-left px-4 py-2 rounded-md ${
                        activeSection === 'general'
                          ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                      onClick={() => setActiveSection('general')}
                    >
                      General
                    </button>
                  </li>
                  <li>
                    <button
                      className={`w-full text-left px-4 py-2 rounded-md ${
                        activeSection === 'permissions'
                          ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                      onClick={() => setActiveSection('permissions')}
                    >
                      Permissions
                    </button>
                  </li>
                  <li>
                    <button
                      className={`w-full text-left px-4 py-2 rounded-md ${
                        activeSection === 'notifications'
                          ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                      onClick={() => setActiveSection('notifications')}
                    >
                      Notifications
                    </button>
                  </li>
                  <li>
                    <button
                      className={`w-full text-left px-4 py-2 rounded-md ${
                        activeSection === 'theme'
                          ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                      onClick={() => setActiveSection('theme')}
                    >
                      Theme
                    </button>
                  </li>
                </ul>
              </nav>
            </div>

            {/* Settings Form */}
            <div className="flex-grow p-6">
              <form onSubmit={handleSubmit}>
                {activeSection === 'general' && (
                  <div className="space-y-4">
                    <h4 className="text-lg font-medium mb-4">General Settings</h4>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Classroom Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Description
                      </label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                        rows={4}
                      ></textarea>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Invite Code
                      </label>
                      <div className="flex">
                        <input
                          type="text"
                          name="inviteCode"
                          value={formData.inviteCode}
                          readOnly
                          className="flex-grow px-3 py-2 border border-r-0 border-gray-300 dark:border-gray-600 rounded-l-md bg-gray-50 dark:bg-gray-600 text-gray-900 dark:text-gray-100"
                        />
                        <button
                          type="button"
                          onClick={regenerateInviteCode}
                          className="px-4 py-2 bg-blue-600 text-white rounded-r-md hover:bg-blue-700 transition"
                        >
                          Regenerate
                        </button>
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Share this code with students to join your classroom
                      </p>
                    </div>
                  </div>
                )}
                
                {activeSection === 'permissions' && (
                  <div className="space-y-4">
                    <h4 className="text-lg font-medium mb-4">Permission Settings</h4>
                    
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="allowStudentsToJoin"
                        name="settings.allowStudentsToJoin"
                        checked={formData.settings.allowStudentsToJoin}
                        onChange={handleInputChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="allowStudentsToJoin" className="ml-2 block text-sm text-gray-900 dark:text-gray-100">
                        Allow new students to join with invite code
                      </label>
                    </div>
                    
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="automaticGrading"
                        name="settings.automaticGrading"
                        checked={formData.settings.automaticGrading}
                        onChange={handleInputChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="automaticGrading" className="ml-2 block text-sm text-gray-900 dark:text-gray-100">
                        Enable automatic grading for assignments
                      </label>
                    </div>
                    
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="showScoresToStudents"
                        name="settings.showScoresToStudents"
                        checked={formData.settings.showScoresToStudents}
                        onChange={handleInputChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="showScoresToStudents" className="ml-2 block text-sm text-gray-900 dark:text-gray-100">
                        Show scores to students immediately
                      </label>
                    </div>
                    
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="allowResubmissions"
                        name="settings.allowResubmissions"
                        checked={formData.settings.allowResubmissions}
                        onChange={handleInputChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="allowResubmissions" className="ml-2 block text-sm text-gray-900 dark:text-gray-100">
                        Allow students to resubmit assignments
                      </label>
                    </div>
                  </div>
                )}
                
                {activeSection === 'notifications' && (
                  <div className="space-y-4">
                    <h4 className="text-lg font-medium mb-4">Notification Settings</h4>
                    
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="notifyOnSubmission"
                        name="settings.notifyOnSubmission"
                        checked={formData.settings.notifyOnSubmission}
                        onChange={handleInputChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="notifyOnSubmission" className="ml-2 block text-sm text-gray-900 dark:text-gray-100">
                        Receive notifications for new submissions
                      </label>
                    </div>
                    
                    <div className="mt-6">
                      <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">Email Notification Preferences</p>
                      <div className="space-y-2">
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            id="emailNewSubmission"
                            checked={true}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <label htmlFor="emailNewSubmission" className="ml-2 block text-sm text-gray-900 dark:text-gray-100">
                            New assignment submissions
                          </label>
                        </div>
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            id="emailNewStudent"
                            checked={true}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <label htmlFor="emailNewStudent" className="ml-2 block text-sm text-gray-900 dark:text-gray-100">
                            New student joins classroom
                          </label>
                        </div>
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            id="emailAssignmentDue"
                            checked={false}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <label htmlFor="emailAssignmentDue" className="ml-2 block text-sm text-gray-900 dark:text-gray-100">
                            Assignment due date reminders
                          </label>
                        </div>
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                        Email notification settings are managed through your account preferences
                      </p>
                    </div>
                  </div>
                )}
                
                {activeSection === 'theme' && (
                  <div className="space-y-4">
                    <h4 className="text-lg font-medium mb-4">Theme Settings</h4>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Theme Color
                      </label>
                      <div className="flex items-center">
                        <input
                          type="color"
                          name="settings.themeColor"
                          value={formData.settings.themeColor}
                          onChange={handleInputChange}
                          className="h-10 w-20 p-1 border border-gray-300 dark:border-gray-600 rounded-md"
                        />
                        <span className="ml-3 text-sm text-gray-600 dark:text-gray-400">
                          {formData.settings.themeColor}
                        </span>
                      </div>
                    </div>
                    
                    <div className="mt-6">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                        Theme Preview
                      </p>
                      <div 
                        className="p-4 rounded-lg border border-gray-200 dark:border-gray-700"
                        style={{
                          background: `linear-gradient(to right, ${formData.settings.themeColor}20, transparent)`,
                          borderLeft: `4px solid ${formData.settings.themeColor}`
                        }}
                      >
                        <div className="flex items-center">
                          <div 
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium"
                            style={{ backgroundColor: formData.settings.themeColor }}
                          >
                            C
                          </div>
                          <div className="ml-3">
                            <h3 className="font-medium">{formData.name}</h3>
                            <p className="text-xs text-gray-600 dark:text-gray-400">Sample classroom preview</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="mt-8 flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : 'Save Settings'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConfigurationPanel;