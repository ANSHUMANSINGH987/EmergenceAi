/**
 * UserProfileForm Component
 * Collects user information for emergency alerts
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../common/Card';
import { Button } from '../common/Button';

export const UserProfileForm = ({ initialData, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    blood_group: initialData?.blood_group || '',
    emergency_contacts: initialData?.emergency_contacts || [],
    auto_alert_enabled: initialData?.auto_alert_enabled ?? true,
  });

  const [newContact, setNewContact] = useState({
    name: '',
    phone: '',
    relationship: '',
  });

  const [showAddContact, setShowAddContact] = useState(false);
  const [errors, setErrors] = useState({});

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (formData.emergency_contacts.length === 0) {
      newErrors.contacts = 'At least one emergency contact is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateContact = () => {
    if (!newContact.name.trim()) return false;
    if (!newContact.phone.trim()) return false;
    if (newContact.phone.length < 10) return false;
    return true;
  };

  const handleAddContact = () => {
    if (validateContact()) {
      setFormData({
        ...formData,
        emergency_contacts: [...formData.emergency_contacts, { ...newContact }],
      });
      setNewContact({ name: '', phone: '', relationship: '' });
      setShowAddContact(false);
      setErrors({ ...errors, contacts: undefined });
    }
  };

  const handleRemoveContact = (index) => {
    setFormData({
      ...formData,
      emergency_contacts: formData.emergency_contacts.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSave(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Personal Information */}
      <Card className="p-6">
        <h3 className="text-xl font-semibold mb-4 text-gray-900">Personal Information</h3>

        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.name ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="John Doe"
            />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
          </div>

          {/* Blood Group */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Blood Group (Optional)
            </label>
            <select
              value={formData.blood_group}
              onChange={(e) => setFormData({ ...formData, blood_group: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select blood group</option>
              {bloodGroups.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Emergency Contacts */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-gray-900">
            Emergency Contacts <span className="text-red-500">*</span>
          </h3>
          <Button
            type="button"
            onClick={() => setShowAddContact(true)}
            variant="secondary"
            className="text-sm"
          >
            + Add Contact
          </Button>
        </div>

        {errors.contacts && (
          <p className="text-red-500 text-sm mb-3">{errors.contacts}</p>
        )}

        {/* Contact List */}
        <div className="space-y-3 mb-4">
          <AnimatePresence>
            {formData.emergency_contacts.map((contact, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
              >
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{contact.name}</p>
                  <p className="text-sm text-gray-600">{contact.phone}</p>
                  {contact.relationship && (
                    <p className="text-xs text-gray-500">{contact.relationship}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveContact(index)}
                  className="text-red-500 hover:text-red-700 font-medium text-sm"
                >
                  Remove
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Add Contact Form */}
        <AnimatePresence>
          {showAddContact && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t pt-4 mt-4"
            >
              <h4 className="font-medium text-gray-900 mb-3">Add New Contact</h4>
              <div className="space-y-3">
                <input
                  type="text"
                  value={newContact.name}
                  onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                  placeholder="Contact Name"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="tel"
                  value={newContact.phone}
                  onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                  placeholder="Phone Number"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="text"
                  value={newContact.relationship}
                  onChange={(e) => setNewContact({ ...newContact, relationship: e.target.value })}
                  placeholder="Relationship (e.g., Family, Friend)"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="flex gap-2">
                  <Button
                    type="button"
                    onClick={handleAddContact}
                    disabled={!validateContact()}
                    className="flex-1"
                  >
                    Add Contact
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      setShowAddContact(false);
                      setNewContact({ name: '', phone: '', relationship: '' });
                    }}
                    variant="secondary"
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Settings */}
      <Card className="p-6">
        <h3 className="text-xl font-semibold mb-4 text-gray-900">Alert Settings</h3>

        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-gray-900">Auto-Alert on Emergency</p>
            <p className="text-sm text-gray-600">
              Automatically send alerts to your contacts when you trigger an emergency
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={formData.auto_alert_enabled}
              onChange={(e) =>
                setFormData({ ...formData, auto_alert_enabled: e.target.checked })
              }
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>
      </Card>

      {/* Actions */}
      <div className="flex gap-4">
        <Button type="submit" className="flex-1">
          Save Profile
        </Button>
        {onCancel && (
          <Button type="button" onClick={onCancel} variant="secondary" className="flex-1">
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
};
